# Use a lightweight official Python image
FROM python:3.11-slim

# Set working directory inside the container
WORKDIR /app

# Copy dependency file first to leverage Docker caching
COPY requirements.txt .

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application code
COPY . .

# Expose the port your app runs on (Cloud Run defaults to 8080)
EXPOSE 8080

# Command to run your app (adjust 'main:app' to match your entry point)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080"]