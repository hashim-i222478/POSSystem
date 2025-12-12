package com.possystem.service;

import com.possystem.dto.ItemDTO;
import com.possystem.entity.Item;
import com.possystem.entity.ItemId;
import com.possystem.exception.ResourceNotFoundException;
import com.possystem.repository.ItemRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ItemServiceTest {

    @Mock
    private ItemRepository itemRepository;

    @InjectMocks
    private ItemService itemService;

    private Item testItem;
    private ItemId testItemId;

    @BeforeEach
    void setUp() {
        testItemId = new ItemId(1, "SALE");
        testItem = new Item(1, "SALE", "Test Item", new BigDecimal("19.99"));
        testItem.setQuantityOnHand(100);
    }

    @Test
    void testCreateItem_Success() {
        // Arrange
        when(itemRepository.save(any(Item.class))).thenReturn(testItem);

        // Act
        ItemDTO result = itemService.createItem(1, "SALE", "Test Item", 
                                               new BigDecimal("19.99"), 100);

        // Assert
        assertNotNull(result);
        assertEquals("Test Item", result.getName());
        assertEquals(new BigDecimal("19.99"), result.getUnitPrice());
        verify(itemRepository, times(1)).save(any(Item.class));
    }

    @Test
    void testGetItem_Success() {
        // Arrange
        when(itemRepository.findByItemIdAndType(1, "SALE")).thenReturn(Optional.of(testItem));

        // Act
        ItemDTO result = itemService.getItem(1, "SALE");

        // Assert
        assertNotNull(result);
        assertEquals("Test Item", result.getName());
        verify(itemRepository, times(1)).findByItemIdAndType(1, "SALE");
    }

    @Test
    void testGetItem_NotFound() {
        // Arrange
        when(itemRepository.findByItemIdAndType(999, "SALE")).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> {
            itemService.getItem(999, "SALE");
        });
    }

    @Test
    void testUpdateItem_Success() {
        // Arrange
        when(itemRepository.findByItemIdAndType(1, "SALE")).thenReturn(Optional.of(testItem));
        when(itemRepository.save(any(Item.class))).thenReturn(testItem);

        // Act
        ItemDTO result = itemService.updateItem(1, "SALE", "Updated Item", 
                                               new BigDecimal("29.99"), true);

        // Assert
        assertNotNull(result);
        verify(itemRepository, times(1)).findByItemIdAndType(1, "SALE");
        verify(itemRepository, times(1)).save(any(Item.class));
    }

    @Test
    void testDeleteItem_Success() {
        // Arrange
        when(itemRepository.findByItemIdAndType(1, "SALE")).thenReturn(Optional.of(testItem));

        // Act
        itemService.deleteItem(1, "SALE");

        // Assert
        verify(itemRepository, times(1)).findByItemIdAndType(1, "SALE");
        verify(itemRepository, times(1)).delete(testItem);
    }

    @Test
    void testDeleteItem_NotFound() {
        // Arrange
        when(itemRepository.findByItemIdAndType(999, "SALE")).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> {
            itemService.deleteItem(999, "SALE");
        });
    }

    @Test
    void testAdjustQuantity_Increase() {
        // Arrange
        int initialQuantity = testItem.getQuantityOnHand();
        when(itemRepository.findByItemIdAndType(1, "SALE")).thenReturn(Optional.of(testItem));

        // Act
        itemService.adjustQuantity(1, "SALE", 50);

        // Assert
        assertEquals(initialQuantity + 50, testItem.getQuantityOnHand());
        verify(itemRepository, times(1)).save(testItem);
    }

    @Test
    void testAdjustQuantity_Decrease() {
        // Arrange
        int initialQuantity = testItem.getQuantityOnHand();
        when(itemRepository.findByItemIdAndType(1, "SALE")).thenReturn(Optional.of(testItem));

        // Act
        itemService.adjustQuantity(1, "SALE", -30);

        // Assert
        assertEquals(initialQuantity - 30, testItem.getQuantityOnHand());
        verify(itemRepository, times(1)).save(testItem);
    }

    @Test
    void testAdjustQuantity_BelowZero() {
        // Arrange
        when(itemRepository.findByItemIdAndType(1, "SALE")).thenReturn(Optional.of(testItem));

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            itemService.adjustQuantity(1, "SALE", -200);
        });
    }

    @Test
    void testVerifyInStock_Sufficient() {
        // Arrange
        when(itemRepository.findByItemIdAndType(1, "SALE")).thenReturn(Optional.of(testItem));

        // Act & Assert - should not throw
        assertDoesNotThrow(() -> {
            itemService.verifyInStock(1, "SALE", 50);
        });
    }

    @Test
    void testVerifyInStock_Insufficient() {
        // Arrange
        when(itemRepository.findByItemIdAndType(1, "SALE")).thenReturn(Optional.of(testItem));

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            itemService.verifyInStock(1, "SALE", 200);
        });
    }
}
