FROM python:3.11-slim

WORKDIR /workspace

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

# Now app.main:app works perfectly because the root is /workspace!
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]