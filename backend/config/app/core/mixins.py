from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import APIException, NotFound, ValidationError as DRFValidationError
from django.core.exceptions import ValidationError
from django.contrib.auth import get_user_model
import logging
from functools import wraps

logger = logging.getLogger(__name__)

User = get_user_model()


class APIResponseMixin:
    """
    Standardized API responses.
    """
    def success_response(self, data=None, message="Success", status_code=status.HTTP_200_OK):
        return Response({
            "success": True,
            "message": message,
            "data": data
        }, status=status_code)

    def error_response(self, message, status_code=status.HTTP_400_BAD_REQUEST):
        return Response({
            "success": False,
            "message": str(message)
        }, status=status_code)


class ExceptionHandlerMixin(APIResponseMixin):
    """
    Centralized exception handling for DRF views.
    """
    def dispatch(self, request, *args, **kwargs):
        try:
            return super().dispatch(request, *args, **kwargs)

        except ValidationError as exc:
            logger.warning(f"Django ValidationError: {exc}")
            return self.error_response(exc, status.HTTP_400_BAD_REQUEST)

        except DRFValidationError as exc:
            logger.warning(f"DRF ValidationError: {exc}")
            return self.error_response(exc.detail, status.HTTP_400_BAD_REQUEST)

        except (LookupError, NotFound):
            logger.warning(f"DRF ValidationError: {exc}")
            return self.error_response("Resource not found", status.HTTP_404_NOT_FOUND)

        except APIException as exc:
            logger.error(f"APIException: {exc}")
            return self.error_response(exc.detail, exc.status_code)

        except Exception:
            logger.exception("Unexpected error occurred")
            return self.error_response("Internal server error", status.HTTP_500_INTERNAL_SERVER_ERROR)


class UserFilteredQuerysetMixin:
    """
    Standard admin/user queryset filtering.
    """

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return self.queryset.model.objects.none()

        user = self.request.user

        if not user.is_authenticated:
            return self.queryset.none()

        if getattr(user, 'user_type', None) == 'admin':
            return self.queryset.all()

        return self.queryset.filter(user=user)  # adjust per model