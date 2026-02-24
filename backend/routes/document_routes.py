from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from database import documents_collection
from datetime import datetime
import base64
from bson import ObjectId

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)

@router.post("/upload")
async def upload_document(
    uhid: str = Form(...),
    documentName: str = Form(...),
    category: str = Form(...),
    notes: str = Form(None),
    uploadedBy: str = Form(...),
    file: UploadFile = File(...)
):
    try:
        # Save file as base64 for local dev simplicity (no file system management needed yet)
        file_content = await file.read()
        file_base64 = base64.b64encode(file_content).decode("utf-8")
        
        doc_data = {
            "uhid": uhid,
            "documentName": documentName,
            "category": category,
            "notes": notes,
            "uploadedBy": uploadedBy,
            "date": datetime.now().strftime("%Y-%m-%d"),
            "fileType": "Image" if file.content_type.startswith("image/") else "PDF",
            "fileName": file.filename,
            "fileBase64": file_base64,
            "created_at": datetime.utcnow()
        }
        
        result = documents_collection.insert_one(doc_data)
        return {"id": str(result.inserted_id), "message": "Document uploaded successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/patient/{uhid}")
def get_patient_documents(uhid: str):
    docs = []
    # Project excluding fileBase64 if we want to list first? 
    # For now, return all to keep it simple as per user request.
    for doc in documents_collection.find({"uhid": uhid}):
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        docs.append(doc)
    return docs

@router.delete("/{doc_id}")
def delete_document(doc_id: str):
    res = documents_collection.delete_one({"_id": ObjectId(doc_id)})
    if res.deleted_count:
        return {"message": "Document deleted"}
    raise HTTPException(status_code=404, detail="Document not found")
