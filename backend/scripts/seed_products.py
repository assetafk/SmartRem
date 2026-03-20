"""Load sample products (run: cd backend && python -m scripts.seed_products)."""

import asyncio
import uuid
from decimal import Decimal

from sqlalchemy.ext.asyncio import AsyncSession

from app.database import AsyncSessionLocal
from app.models import Product

SAMPLE = [
    ("Ноутбук Pro 14", "Лёгкий ноутбук для работы и учёбы", Decimal("129990.00"), "https://picsum.photos/seed/laptop/400/300", "Электроника"),
    ("Смартфон X", "OLED-экран, 128 ГБ", Decimal("89990.00"), "https://picsum.photos/seed/phone/400/300", "Электроника"),
    ("Наушники BT", "Шумоподавление", Decimal("12990.00"), "https://picsum.photos/seed/headphones/400/300", "Электроника"),
    ("Умные часы", "Пульс, GPS", Decimal("19990.00"), "https://picsum.photos/seed/watch/400/300", "Электроника"),
    ("Планшет Air", "10 дюймов", Decimal("45990.00"), "https://picsum.photos/seed/tablet/400/300", "Электроника"),
    ("Клавиатура механическая", "RGB подсветка", Decimal("8990.00"), "https://picsum.photos/seed/kb/400/300", "Периферия"),
    ("Мышь игровая", "16000 DPI", Decimal("3490.00"), "https://picsum.photos/seed/mouse/400/300", "Периферия"),
    ("Монитор 27\"", "IPS 144 Гц", Decimal("27990.00"), "https://picsum.photos/seed/monitor/400/300", "Электроника"),
    ("Веб-камера HD", "Автофокус", Decimal("4990.00"), "https://picsum.photos/seed/cam/400/300", "Периферия"),
    ("Микрофон USB", "Для стримов", Decimal("6990.00"), "https://picsum.photos/seed/mic/400/300", "Периферия"),
    ("Кресло офисное", "Эргономика", Decimal("18990.00"), "https://picsum.photos/seed/chair/400/300", "Мебель"),
    ("Стол письменный", "Дуб, 120 см", Decimal("15990.00"), "https://picsum.photos/seed/desk/400/300", "Мебель"),
    ("Лампа настольная", "Регулировка яркости", Decimal("2490.00"), "https://picsum.photos/seed/lamp/400/300", "Мебель"),
    ("Книга «Python»", "Базовый курс", Decimal("1990.00"), "https://picsum.photos/seed/bookpy/400/300", "Книги"),
    ("Книга «SQL»", "Практика", Decimal("1790.00"), "https://picsum.photos/seed/booksql/400/300", "Книги"),
    ("Футболка базовая", "Хлопок", Decimal("1490.00"), "https://picsum.photos/seed/shirt/400/300", "Одежда"),
    ("Джинсы slim", "Синие", Decimal("3990.00"), "https://picsum.photos/seed/jeans/400/300", "Одежда"),
    ("Кроссовки run", "Амортизация", Decimal("7990.00"), "https://picsum.photos/seed/shoes/400/300", "Одежда"),
    ("Рюкзак городской", "25 л", Decimal("4590.00"), "https://picsum.photos/seed/bag/400/300", "Аксессуары"),
    ("Бутылка для воды", "750 мл", Decimal("890.00"), "https://picsum.photos/seed/bottle/400/300", "Аксессуары"),
    ("Кофеварка капельная", "1.2 л", Decimal("5990.00"), "https://picsum.photos/seed/coffee/400/300", "Бытовая техника"),
    ("Чайник электрический", "Стекло", Decimal("3490.00"), "https://picsum.photos/seed/kettle/400/300", "Бытовая техника"),
    ("Пылесос робот", "Станция самоочистки", Decimal("45990.00"), "https://picsum.photos/seed/vacuum/400/300", "Бытовая техника"),
    ("Увлажнитель воздуха", "4 л", Decimal("4290.00"), "https://picsum.photos/seed/humid/400/300", "Бытовая техника"),
    ("Гироскутер", "10 дюймов", Decimal("18990.00"), "https://picsum.photos/seed/hover/400/300", "Спорт"),
    ("Гантели 2×10 кг", "Резина", Decimal("4990.00"), "https://picsum.photos/seed/dumbbell/400/300", "Спорт"),
    ("Коврик для йоги", "ПВХ", Decimal("1290.00"), "https://picsum.photos/seed/yoga/400/300", "Спорт"),
    ("Набор отвёрток", "32 предмета", Decimal("2190.00"), "https://picsum.photos/seed/tools/400/300", "Инструменты"),
    ("Дрель-шуруповёрт", "18 В", Decimal("8990.00"), "https://picsum.photos/seed/drill/400/300", "Инструменты"),
    ("Лопата садовая", "Сталь", Decimal("990.00"), "https://picsum.photos/seed/shovel/400/300", "Сад"),
    ("Горшок керамический", "Диаметр 20 см", Decimal("790.00"), "https://picsum.photos/seed/pot/400/300", "Сад"),
]


async def seed(session: AsyncSession) -> None:
    for name, desc, price, image, category in SAMPLE:
        session.add(
            Product(
                id=uuid.uuid4(),
                name=name,
                description=desc,
                price=price,
                image=image,
                category=category,
            )
        )
    await session.commit()


async def main() -> None:
    async with AsyncSessionLocal() as session:
        await seed(session)
    print(f"Seeded {len(SAMPLE)} products.")


if __name__ == "__main__":
    asyncio.run(main())
