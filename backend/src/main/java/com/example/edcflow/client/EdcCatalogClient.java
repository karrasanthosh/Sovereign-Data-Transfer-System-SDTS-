package com.example.edcflow.client;

import com.example.edcflow.model.CatalogItem;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.HttpStatusCodeException;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class EdcCatalogClient {
    
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    
    /**
     * Fetch catalog from Provider EDC
     */
    public List<CatalogItem> getCatalog(String providerEdcUrl) {
        try {
            String normalizedProviderUrl = normalizeProviderUrl(providerEdcUrl);
            String catalogUrl = normalizedProviderUrl + "/api/v1/catalog/datasets";
            log.info("Fetching catalog from: {}", catalogUrl);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<Void> entity = new HttpEntity<>(headers);

            ResponseEntity<Map> responseEntity = restTemplate.exchange(catalogUrl, HttpMethod.GET, entity, Map.class);
            Map response = responseEntity.getBody();
            if (response != null && response.containsKey("value")) {
                List<Map<String, Object>> items = (List<Map<String, Object>>) response.get("value");
                return mapToCatalogItems(items);
            }
            return new ArrayList<>();
        } catch (HttpStatusCodeException e) {
            log.error("Provider catalog request failed with status {} and body {}", e.getStatusCode(), e.getResponseBodyAsString(), e);
            throw new RuntimeException(
                    "Provider catalog request failed with status " + e.getStatusCode().value() + ": " + e.getResponseBodyAsString(),
                    e
            );
        } catch (Exception e) {
            log.error("Error fetching catalog", e);
            String rootMessage = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
            throw new RuntimeException("Failed to fetch catalog from provider: " + rootMessage, e);
        }
    }

    private String normalizeProviderUrl(String providerEdcUrl) {
        if (providerEdcUrl == null || providerEdcUrl.isBlank()) {
            throw new IllegalArgumentException("provider-edc-url is required");
        }
        return providerEdcUrl.endsWith("/")
                ? providerEdcUrl.substring(0, providerEdcUrl.length() - 1)
                : providerEdcUrl;
    }
    
    private List<CatalogItem> mapToCatalogItems(List<Map<String, Object>> rawItems) {
        List<CatalogItem> items = new ArrayList<>();
        for (Map<String, Object> item : rawItems) {
            try {
                CatalogItem catalogItem = CatalogItem.builder()
                        .id((String) item.get("@id"))
                        .name((String) item.getOrDefault("name", "Unknown"))
                        .description((String) item.getOrDefault("description", ""))
                        .properties((Map<String, Object>) item.getOrDefault("properties", new HashMap<>()))
                        .build();
                items.add(catalogItem);
            } catch (Exception e) {
                log.warn("Error mapping catalog item: {}", item, e);
            }
        }
        return items;
    }
}
