package com.example.edcflow.service;

import com.example.edcflow.client.EdcCatalogClient;
import com.example.edcflow.client.EdcNegotiationClient;
import com.example.edcflow.client.EdcTransferClient;
import com.example.edcflow.dto.CatalogRequestDto;
import com.example.edcflow.dto.NegotiationRequestDto;
import com.example.edcflow.dto.TransferRequestDto;
import com.example.edcflow.model.CatalogItem;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

/**
 * EDC Orchestration Service
 * Coordinates the entire data exchange flow:
 * 1. Catalog discovery
 * 2. Contract negotiation
 * 3. Data transfer
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EdcOrchestrationService {
    
    private final EdcCatalogClient catalogClient;
    private final EdcNegotiationClient negotiationClient;
    private final EdcTransferClient transferClient;
    
    /**
     * Step 1: Query the Provider EDC catalog
     */
    public List<CatalogItem> fetchCatalog(CatalogRequestDto request) {
        log.info("Fetching catalog from provider: {}", request.getProviderEdcUrl());
        return catalogClient.getCatalog(request.getProviderEdcUrl());
    }
    
    /**
     * Step 2: Initiate contract negotiation
     */
    public String initiateContractNegotiation(NegotiationRequestDto request) {
        log.info("Initiating contract negotiation for asset: {}", request.getAssetId());
        
        String negotiationId = negotiationClient.initiateNegotiation(
                request.getConsumerConnectorUrl(),
                request.getProviderEdcUrl(),
                request.getAssetId(),
                request.getPolicyId()
        );
        
        log.info("Negotiation initiated with ID: {}", negotiationId);
        return negotiationId;
    }
    
    /**
     * Poll negotiation status
     */
    public Map<String, Object> getNegotiationStatus(String consumerConnectorUrl, String negotiationId) {
        log.info("Polling negotiation status: {}", negotiationId);
        Map<String, Object> status = negotiationClient.getNegotiationStatus(consumerConnectorUrl, negotiationId);
        log.info("Negotiation status: {}", status);
        return status;
    }
    
    /**
     * Step 3: Initiate data transfer
     */
    public String initiateDataTransfer(TransferRequestDto request) {
        log.info("Initiating data transfer for asset: {}", request.getAssetId());
        
        String transferId = transferClient.initiateTransfer(
                request.getConsumerConnectorUrl(),
                request.getProviderEdcUrl(),
                request.getAssetId(),
                request.getContractId(),
                request.getDestinationPath()
        );
        
        log.info("Transfer initiated with ID: {}", transferId);
        return transferId;
    }
    
    /**
     * Poll transfer status
     */
    public Map<String, Object> getTransferStatus(String consumerConnectorUrl, String transferId) {
        log.info("Polling transfer status: {}", transferId);
        Map<String, Object> status = transferClient.getTransferStatus(consumerConnectorUrl, transferId);
        log.info("Transfer status: {}", status);
        return status;
    }
}
