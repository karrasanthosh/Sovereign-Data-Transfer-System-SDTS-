package com.example.edcflow.client;

import com.example.edcflow.model.TransferProcess;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class EdcTransferClient {
    
    private final RestTemplate restTemplate;
    
    /**
     * Initiate transfer process (data download)
     */
    public String initiateTransfer(
            String consumerConnectorUrl,
            String providerEdcUrl,
            String assetId,
            String contractId,
            String destinationPath
    ) {
        try {
            String transferUrl = consumerConnectorUrl + "/api/v1/transferprocesses";
            
            Map<String, Object> transferPayload = new HashMap<>();
            transferPayload.put("dataDestination", Map.of(
                    "type", "HttpData",
                    "baseUrl", destinationPath
            ));
            transferPayload.put("assetId", assetId);
            transferPayload.put("contractId", contractId);
            transferPayload.put("connectorAddress", providerEdcUrl + "/api/v1/ids/multipart");
            transferPayload.put("protocol", "ids-multipart");
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(transferPayload, headers);
            
            log.info("Initiating transfer with payload: {}", transferPayload);
            ResponseEntity<Map> response = restTemplate.postForEntity(transferUrl, entity, Map.class);
            
            if (response.getBody() != null && response.getBody().containsKey("id")) {
                return (String) response.getBody().get("id");
            }
            
            throw new RuntimeException("No transfer process ID received");
        } catch (Exception e) {
            log.error("Error initiating transfer", e);
            throw new RuntimeException("Failed to initiate transfer", e);
        }
    }
    
    /**
     * Poll transfer process status
     */
    public Map<String, Object> getTransferStatus(String consumerConnectorUrl, String transferId) {
        try {
            String statusUrl = consumerConnectorUrl + "/api/v1/transferprocesses/" + transferId;
            
            log.info("Checking transfer status: {}", statusUrl);
            ResponseEntity<Map> response = restTemplate.getForEntity(statusUrl, Map.class);
            
            return response.getBody() != null ? response.getBody() : new HashMap<>();
        } catch (Exception e) {
            log.error("Error fetching transfer status", e);
            throw new RuntimeException("Failed to fetch transfer status", e);
        }
    }
}
