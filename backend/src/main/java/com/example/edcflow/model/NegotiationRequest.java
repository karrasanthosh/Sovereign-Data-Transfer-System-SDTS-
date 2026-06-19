package com.example.edcflow.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NegotiationRequest {
    
    @JsonProperty("counterparty-address")
    private String counterpartyAddress;
    
    @JsonProperty("protocol")
    private String protocol;
    
    @JsonProperty("offer")
    private ContractOffer offer;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ContractOffer {
        @JsonProperty("offerId")
        private String offerId;
        
        @JsonProperty("assetId")
        private String assetId;
        
        @JsonProperty("policyId")
        private String policyId;
    }
}
