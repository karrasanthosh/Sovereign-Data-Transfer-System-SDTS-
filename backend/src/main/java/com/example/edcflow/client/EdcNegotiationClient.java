package com.example.edcflow.client;

import com.example.edcflow.model.NegotiationRequest;
import com.fasterxml.jackson.databind.ObjectMapper;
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
public class EdcNegotiationClient {
    
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    
    /**
     * Initiate contract negotiation with Provider EDC
     */
    public String initiateNegotiation(
            String consumerConnectorUrl,
            String providerEdcUrl,
            String assetId,
            String policyId
    ) {
        try {
            String negotiationUrl = consumerConnectorUrl + "/api/v1/contractnegotiations";
            
            Map<String, Object> negotiationPayload = new HashMap<>();
            negotiationPayload.put("counterparty-address", providerEdcUrl + "/api/v1/ids/multipart");
            negotiationPayload.put("protocol", "ids-multipart");
            
            Map<String, Object> offer = new HashMap<>();
            offer.put("offerId", "urn:offer:1");
            offer.put("assetId", assetId);
            offer.put("policyId", policyId);
            negotiationPayload.put("offer", offer);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(negotiationPayload, headers);
            
            log.info("Initiating negotiation with payload: {}", negotiationPayload);
            ResponseEntity<Map> response = restTemplate.postForEntity(negotiationUrl, entity, Map.class);
            
            if (response.getBody() != null && response.getBody().containsKey("id")) {
                return (String) response.getBody().get("id");
            }
            
            throw new RuntimeException("No negotiation ID received");
        } catch (Exception e) {
            log.error("Error initiating negotiation", e);
            throw new RuntimeException("Failed to initiate negotiation", e);
        }
    }
    
    /**
     * Poll negotiation status
     */
    public Map<String, Object> getNegotiationStatus(String consumerConnectorUrl, String negotiationId) {
        try {
            String statusUrl = consumerConnectorUrl + "/api/v1/contractnegotiations/" + negotiationId;
            
            log.info("Checking negotiation status: {}", statusUrl);
            ResponseEntity<Map> response = restTemplate.getForEntity(statusUrl, Map.class);
            
            return response.getBody() != null ? response.getBody() : new HashMap<>();
        } catch (Exception e) {
            log.error("Error fetching negotiation status", e);
            throw new RuntimeException("Failed to fetch negotiation status", e);
        }
    }
}
