from sqlalchemy import Column, Integer, String
from database import Base

class Boat(Base):

    __tablename__ = "boats"

    id = Column(Integer, primary_key=True, index=True)

    boat_name = Column(String)

    fisherman_name = Column(String)

    fishing_area = Column(String)

    contact_number = Column(String)

    departure_time = Column(String)

    expected_return = Column(String)

    status = Column(String)
