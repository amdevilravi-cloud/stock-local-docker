# Dockerfile for Stock Predictor Backend
FROM python:3.11-slim

# Set work directory
WORKDIR /app

# Install dependencies
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy app code
COPY ./app ./app
 # COPY .env .env
RUN if [ -f .env ]; then echo ".env found"; else echo ".env not found, skipping"; fi

# Expose port
EXPOSE 8000

# Run the app
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
