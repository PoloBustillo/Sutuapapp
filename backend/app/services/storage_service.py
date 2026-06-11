"""
Servicio de almacenamiento.
Maneja operaciones con MinIO/S3 para documentos y imágenes.
"""

import uuid
from typing import Optional

from minio import Minio
from minio.error import S3Error

from app.config import settings


class StorageService:
    """
    Servicio de almacenamiento de objetos.

    Proporciona métodos para:
    - Subir imágenes de recibos
    - Generar URLs firmadas para acceso
    - Gestionar buckets de almacenamiento

    Attributes:
        client: Cliente MinIO conectado al servicio.
    """

    def __init__(self):
        """Inicializa el cliente MinIO con la configuración del sistema."""
        self.client = Minio(
            settings.MINIO_ENDPOINT,
            access_key=settings.MINIO_ACCESS_KEY,
            secret_key=settings.MINIO_SECRET_KEY,
            secure=settings.MINIO_USE_SSL,
        )
        self.bucket = settings.MINIO_BUCKET

    def ensure_bucket(self) -> None:
        """
        Asegura que el bucket de almacenamiento exista.
        Lo crea si no existe.
        """
        if not self.client.bucket_exists(self.bucket):
            self.client.make_bucket(self.bucket)

    async def upload_image(
        self,
        file_data: bytes,
        filename: str,
        content_type: str = "image/jpeg",
        prefix: str = "receipts",
    ) -> str:
        """
        Sube una imagen al almacenamiento.

        Args:
            file_data: Datos binarios del archivo.
            filename: Nombre del archivo.
            content_type: Tipo MIME del archivo.
            prefix: Prefijo de organización (carpeta virtual).

        Returns:
            Nombre del objeto almacenado.
        """
        self.ensure_bucket()
        object_name = f"{prefix}/{filename}"

        from io import BytesIO

        self.client.put_object(
            self.bucket,
            object_name,
            BytesIO(file_data),
            length=len(file_data),
            content_type=content_type,
        )

        return object_name

    def get_signed_url(
        self,
        object_name: str,
        expires: int = 3600,
    ) -> Optional[str]:
        """
        Genera una URL firmada para acceder a un objeto.

        Args:
            object_name: Nombre del objeto en el bucket.
            expires: Tiempo de expiración en segundos (default: 1 hora).

        Returns:
            URL firmada o None si el objeto no existe.
        """
        try:
            url = self.client.presigned_get_object(
                self.bucket, object_name, expires=expires
            )
            return url
        except S3Error:
            return None

    async def delete_image(self, object_name: str) -> bool:
        """
        Elimina una imagen del almacenamiento.

        Args:
            object_name: Nombre del objeto a eliminar.

        Returns:
            True si se eliminó exitosamente, False otherwise.
        """
        try:
            self.client.remove_object(self.bucket, object_name)
            return True
        except S3Error:
            return False

    def generate_receipt_filename(
        self,
        receipt_id: uuid.UUID,
        extension: str = "jpg",
    ) -> str:
        """
        Genera un nombre de archivo único para un recibo.

        Args:
            receipt_id: ID del recibo.
            extension: Extensión del archivo.

        Returns:
            Nombre de archivo único.
        """
        return f"{receipt_id}_{uuid.uuid4().hex[:8]}.{extension}"
