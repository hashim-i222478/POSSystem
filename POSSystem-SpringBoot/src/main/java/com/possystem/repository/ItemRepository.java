package com.possystem.repository;

import com.possystem.entity.Item;
import com.possystem.entity.ItemId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ItemRepository extends JpaRepository<Item, ItemId> {
    
    @Query("SELECT i FROM Item i WHERE i.id.itemType = 'SALE' AND i.isActive = true")
    List<Item> findAllSaleItems();
    
    @Query("SELECT i FROM Item i WHERE i.id.itemType = 'RENTAL' AND i.isActive = true")
    List<Item> findAllRentalItems();
    
    @Query("SELECT i FROM Item i WHERE i.id.itemId = :itemId AND i.id.itemType = :itemType")
    Optional<Item> findByItemIdAndType(@Param("itemId") Integer itemId, @Param("itemType") String itemType);
    
    @Query("SELECT i FROM Item i WHERE i.isActive = true")
    List<Item> findAllActive();
    
    @Query("SELECT i FROM Item i WHERE i.quantityOnHand <= 5 AND i.isActive = true")
    List<Item> findLowStockItems();
}
