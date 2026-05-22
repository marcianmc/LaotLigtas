from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models
from datetime import datetime

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# ALLOW FRONTEND CONNECTION
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# LOGIN
@app.post("/login")
def login(data: dict):

    username = data.get("username")
    password = data.get("password")

    if username == "admin" and password == "admin123":
        return {
            "success": True
        }

    return {
        "success": False
    }

# HOME
@app.get("/")
def home():
    return {
        "message": "Laot Ligtas API Running"
    }

# GET BOATS
@app.get("/boats")
def get_boats():

    db = SessionLocal()

    try:

        boats = db.query(models.Boat).all()

        return boats

    finally:

        db.close()

# CREATE BOAT
@app.post("/boats")
def create_boat(data: dict):

    db = SessionLocal()

    try:

        boat = models.Boat(
            boat_name=data.get("boat_name"),
            fisherman_name=data.get("fisherman_name"),
            fishing_area=data.get("fishing_area"),
            contact_number=data.get("contact_number"),
            departure_time=data.get("departure_time"),
            expected_return=data.get("expected_return"),
            status="ACTIVE"
        )

        db.add(boat)

        db.commit()

        db.refresh(boat)

        return {
            "message": "Boat Registered"
        }

    finally:

        db.close()

# DELETE BOAT
@app.delete("/boats/{boat_id}")
def delete_boat(boat_id: int):

    db = SessionLocal()

    try:

        boat = db.query(models.Boat).filter(
            models.Boat.id == boat_id
        ).first()

        if not boat:

            return {
                "message": "Boat not found"
            }

        db.delete(boat)

        db.commit()

        return {
            "message": "Boat deleted"
        }

    finally:

        db.close()

# MARK RETURNED
@app.put("/boats/{boat_id}/returned")
def mark_returned(boat_id: int):

    db = SessionLocal()

    try:

        boat = db.query(models.Boat).filter(
            models.Boat.id == boat_id
        ).first()

        if not boat:

            return {
                "message": "Boat not found"
            }

        boat.status = "RETURNED"

        db.commit()

        return {
            "message": "Boat returned"
        }

    finally:

        db.close()

