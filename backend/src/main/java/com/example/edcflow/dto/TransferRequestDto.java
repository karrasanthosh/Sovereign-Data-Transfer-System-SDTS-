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
public class TransferRequestDto {
    
    @JsonProperty("asset-id")
    private String assetId;
    
    @JsonProperty("contract-id")
    private String contractId;
    
    @JsonProperty("provider-edc-url")
    private String providerEdcUrl;
    
    @JsonProperty("consumer-connector-url")
    private String consumerConnectorUrl;
    
    @JsonProperty("destination-path")
    private String destinationPath;
}
