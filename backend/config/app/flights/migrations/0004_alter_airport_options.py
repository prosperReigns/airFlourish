from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [("flights", "0003_airport_reference_data")]

    operations = [
        migrations.AlterModelOptions(
            name="airport",
            options={"ordering": ("city", "name")},
        ),
    ]
