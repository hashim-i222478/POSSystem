package com.possystem.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.possystem.dto.ItemDTO;
import com.possystem.service.ItemService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class ItemControllerTest {

    private MockMvc mockMvc;

    @Mock
    private ItemService itemService;

    @InjectMocks
    private ItemController itemController;

    private ItemDTO testItem;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(itemController).build();
        objectMapper = new ObjectMapper();

        testItem = new ItemDTO(1, "SALE", "Test Item", new BigDecimal("19.99"), 100);
    }

    @Test
    void testGetSaleItems_Success() throws Exception {
        // Arrange
        List<ItemDTO> items = Arrays.asList(testItem);
        when(itemService.getAllSaleItems()).thenReturn(items);

        // Act & Assert
        mockMvc.perform(get("/api/items/sale")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());

        verify(itemService, times(1)).getAllSaleItems();
    }

    @Test
    void testGetRentalItems_Success() throws Exception {
        // Arrange
        List<ItemDTO> items = Arrays.asList(testItem);
        when(itemService.getAllRentalItems()).thenReturn(items);

        // Act & Assert
        mockMvc.perform(get("/api/items/rental")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());

        verify(itemService, times(1)).getAllRentalItems();
    }

    @Test
    void testGetItem_Success() throws Exception {
        // Arrange
        when(itemService.getItem(anyInt(), anyString())).thenReturn(testItem);

        // Act & Assert
        mockMvc.perform(get("/api/items/1/SALE")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());

        verify(itemService, times(1)).getItem(1, "SALE");
    }

    @Test
    void testCreateItem_Success() throws Exception {
        // Arrange
        when(itemService.createItem(anyInt(), anyString(), anyString(), any(), anyInt()))
                .thenReturn(testItem);

        ItemController.CreateItemRequest request = new ItemController.CreateItemRequest();
        request.setItemId(1);
        request.setItemType("SALE");
        request.setName("Test Item");
        request.setUnitPrice(new BigDecimal("19.99"));
        request.setQuantityOnHand(100);

        // Act & Assert
        mockMvc.perform(post("/api/items")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());

        verify(itemService, times(1)).createItem(anyInt(), anyString(), anyString(), any(), anyInt());
    }

    @Test
    void testUpdateItem_Success() throws Exception {
        // Arrange
        when(itemService.updateItem(anyInt(), anyString(), anyString(), any(), any()))
                .thenReturn(testItem);

        ItemController.UpdateItemRequest request = new ItemController.UpdateItemRequest();
        request.setName("Updated Item");
        request.setUnitPrice(new BigDecimal("29.99"));
        request.setIsActive(true);

        // Act & Assert
        mockMvc.perform(put("/api/items/1/SALE")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());

        verify(itemService, times(1)).updateItem(anyInt(), anyString(), anyString(), any(), any());
    }

    @Test
    void testDeleteItem_Success() throws Exception {
        // Arrange
        doNothing().when(itemService).deleteItem(anyInt(), anyString());

        // Act & Assert
        mockMvc.perform(delete("/api/items/1/SALE")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());

        verify(itemService, times(1)).deleteItem(1, "SALE");
    }

    @Test
    void testAdjustQuantity_Success() throws Exception {
        // Arrange
        doNothing().when(itemService).adjustQuantity(anyInt(), anyString(), anyInt());

        ItemController.AdjustQuantityRequest request = new ItemController.AdjustQuantityRequest();
        request.setQuantityAdjustment(50);

        // Act & Assert
        mockMvc.perform(post("/api/items/1/SALE/adjust")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());

        verify(itemService, times(1)).adjustQuantity(1, "SALE", 50);
    }

    @Test
    void testGetLowStockItems_Success() throws Exception {
        // Arrange
        List<ItemDTO> items = Arrays.asList(testItem);
        when(itemService.getLowStockItems()).thenReturn(items);

        // Act & Assert
        mockMvc.perform(get("/api/items/stock/low")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());

        verify(itemService, times(1)).getLowStockItems();
    }
}
