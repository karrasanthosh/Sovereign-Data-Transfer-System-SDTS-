package com.example.edcflow.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NegotiationRequestDto {
    
    @JsonProperty("asset-id")
    private String assetId;
    
    @JsonProperty("policy-id")
    private String policyId;
    
    @JsonProperty("provider-edc-url")
    private String providerEdcUrl;
    
    @JsonProperty("consumer-connector-url")
    private String consumerConnectorUrl;
}
