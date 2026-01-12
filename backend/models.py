from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    price = Column(Float)
    
    # Hubungan ke tabel movements
    movements = relationship("StockMovement", back_populates="product")

class StockMovement(Base):
    __tablename__ = "stock_movements"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    
    # quantity: Positif (+) untuk stok masuk, Negatif (-) untuk penjualan
    quantity = Column(Integer) 
    timestamp = Column(DateTime, default=datetime.utcnow)
    note = Column(String, nullable=True) # e.g., "Order #123" or "Restock Vendor A"

    product = relationship("Product", back_populates="movements")