FROM python:3.12-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py .
COPY static ./static

VOLUME ["/data"]
ENV PORT=8095
ENV DATA_DIR=/data

EXPOSE 8095
CMD ["python", "app.py"]
