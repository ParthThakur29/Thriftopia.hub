FROM python:3.11-slim

WORKDIR /workspace

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy all backend code into the container
COPY app ./app

# CRITICAL FIX: Run your application using module syntax (-m) 
# instead of a direct file path so relative imports work perfectly
CMD ["python", "-m", "app.main"]

