package com.example.edcflow.controller;

import com.example.edcflow.dto.CatalogRequestDto;
import com.example.edcflow.dto.NegotiationRequestDto;
import com.example.edcflow.dto.TransferRequestDto;
import com.example.edcflow.model.CatalogItem;
import com.example.edcflow.service.EdcOrchestrationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST API for EDC Flow Orchestration
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/edc")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class EdcFlowController {
    
    private final EdcOrchestrationService orchestrationService;
    
    /**
     * GET /api/v1/edc/health - Health check
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "UP"));
    }
    
    /**
     * POST /api/v1/edc/catalog - Fetch Provider catalog
     * Request body: { "provider-edc-url": "http://..." }
     */
    @PostMapping("/catalog")
    public ResponseEntity<?> getCatalog(@RequestBody CatalogRequestDto request) {
        try {
            log.info("Catalog request received for provider: {}", request.getProviderEdcUrl());
            List<CatalogItem> catalog = orchestrationService.fetchCatalog(request);
            return ResponseEntity.ok(Map.of("items", catalog));
        } catch (IllegalArgumentException e) {
            log.warn("Invalid catalog request", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error fetching catalog", e);
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    /**
     * POST /api/v1/edc/negotiate - Initiate contract negotiation
     * Request body: {
     *   "asset-id": "...",
     *   "policy-id": "...",
     *   "provider-edc-url": "...",
     *   "consumer-connector-url": "..."
     * }
     */
    @PostMapping("/negotiate")
    public ResponseEntity<?> initiateNegotiation(@RequestBody NegotiationRequestDto request) {
        try {
            log.info("Negotiation request received for asset: {}", request.getAssetId());
            String negotiationId = orchestrationService.initiateContractNegotiation(request);
            return ResponseEntity.ok(Map.of("negotiation-id", negotiationId));
        } catch (Exception e) {
            log.error("Error initiating negotiation", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    /**
     * GET /api/v1/edc/negotiate/{negotiationId} - Poll negotiation status
     */
    @GetMapping("/negotiate/{negotiationId}")
    public ResponseEntity<?> getNegotiationStatus(
            @PathVariable String negotiationId,
            @RequestParam String consumerConnectorUrl
    ) {
        try {
            log.info("Fetching negotiation status: {}", negotiationId);
            Map<String, Object> status = orchestrationService.getNegotiationStatus(consumerConnectorUrl, negotiationId);
            return ResponseEntity.ok(status);
        } catch (Exception e) {
            log.error("Error fetching negotiation status", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    /**
     * POST /api/v1/edc/transfer - Initiate data transfer
     * Request body: {
     *   "asset-id": "...",
     *   "contract-id": "...",
     *   "provider-edc-url": "...",
     *   "consumer-connector-url": "...",
     *   "destination-path": "..."
     * }
     */
    @PostMapping("/transfer")
    public ResponseEntity<?> initiateTransfer(@RequestBody TransferRequestDto request) {
        try {
            log.info("Transfer request received for asset: {}", request.getAssetId());
            String transferId = orchestrationService.initiateDataTransfer(request);
            return ResponseEntity.ok(Map.of("transfer-id", transferId));
        } catch (Exception e) {
            log.error("Error initiating transfer", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    /**
     * GET /api/v1/edc/transfer/{transferId} - Poll transfer status
     */
    @GetMapping("/transfer/{transferId}")
    public ResponseEntity<?> getTransferStatus(
            @PathVariable String transferId,
            @RequestParam String consumerConnectorUrl
    ) {
        try {
            log.info("Fetching transfer status: {}", transferId);
            Map<String, Object> status = orchestrationService.getTransferStatus(consumerConnectorUrl, transferId);
            return ResponseEntity.ok(status);
        } catch (Exception e) {
            log.error("Error fetching transfer status", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
}
