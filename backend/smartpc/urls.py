from django.contrib import admin
from django.urls import path, include
from django.views.generic import RedirectView

urlpatterns = [
    path('', RedirectView.as_view(url='http://localhost:3333/', permanent=False)),
    path('admin/', admin.site.urls),
    path('api/auth/', include('authentication.urls')),
]

