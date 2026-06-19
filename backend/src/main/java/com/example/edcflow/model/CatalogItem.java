package com.example.edcflow.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CatalogItem {
    private String id;
    private String name;
    private String description;
    
    @JsonProperty("policy-id")
    private String policyId;
    
    private Map<String, Object> properties;
    private List<String> assetTypes;
}
