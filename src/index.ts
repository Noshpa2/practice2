import inquirer from 'inquirer';
import * as readline from 'readline';

interface Car {
  id: number;
  manufacturer: string;
  model: string;
  year: number;
  condition: 'новая' | 'б/у';
  price: number;
}

class CarCatalog {
  private cars: Car[] = [];
  private nextId: number = 1;

  createCar(
    manufacturer: string,
    model: string,
    year: number,
    condition: 'новая' | 'б/у',
    price: number
  ): Car {
    const car: Car = {
      id: this.nextId++,
      manufacturer,
      model,
      year,
      condition,
      price
    };
    this.cars.push(car);
    return car;
  }

  getAll(): Car[] {
    return this.cars;
  }

  getById(id: number): Car | undefined {
    return this.cars.find(c => c.id === id);
  }

  editCar(id: number, updates: Partial<Omit<Car, 'id'>>): Car | undefined {
    const index = this.cars.findIndex(c => c.id === id);
    if (index === -1) return undefined;

    this.cars[index] = { ...this.cars[index], ...updates };
    return this.cars[index];
  }

  removeCar(id: number): boolean {
    const index = this.cars.findIndex(c => c.id === id);
    if (index === -1) return false;

    this.cars.splice(index, 1);
    return true;
  }
}

const catalog = new CarCatalog();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function input(question: string): Promise<string> {
  return new Promise(resolve => {
    rl.question(question, resolve);
  });
}

async function mainMenu(): Promise<void> {
  console.log('\n==============================');
  console.log('🚘  СИСТЕМА УЧЁТА АВТОМОБИЛЕЙ');
  console.log('==============================');
  console.log('1 → Добавить запись');
  console.log('2 → Показать каталог');
  console.log('3 → Поиск по ID');
  console.log('4 → Редактировать');
  console.log('5 → Удалить');
  console.log('6 → Выход');
  console.log('------------------------------\n');

  const choice = await input('👉 Ваш выбор: ');

  switch (choice.trim()) {
    case '1':
      await createCarFlow();
      break;
    case '2':
      await printAllCars();
      break;
    case '3':
      await searchCar();
      break;
    case '4':
      await editCarFlow();
      break;
    case '5':
      await removeCarFlow();
      break;
    case '6':
      console.log('\n👋 Завершение работы...');
      rl.close();
      process.exit(0);
    default:
      console.log('\n⚠️ Неверный выбор!\n');
      await mainMenu();
  }
}

async function createCarFlow(): Promise<void> {
  console.log('\n➕ Добавление автомобиля\n');

  const manufacturer = await input('Марка: ');
  if (!manufacturer.trim()) {
    console.log('❌ Поле обязательно\n');
    return mainMenu();
  }

  const model = await input('Модель: ');
  if (!model.trim()) {
    console.log('❌ Поле обязательно\n');
    return mainMenu();
  }

  const yearStr = await input('Год: ');
  const year = parseInt(yearStr);
  if (isNaN(year) || year < 1886 || year > new Date().getFullYear() + 1) {
    console.log('❌ Ошибка в годе\n');
    return mainMenu();
  }

  let conditionInput = '';
  while (!['новая', 'б/у'].includes(conditionInput)) {
    conditionInput = (await input('Состояние (новая/б/у): ')).trim().toLowerCase();
    if (!['новая', 'б/у'].includes(conditionInput)) {
      console.log('❌ Только "новая" или "б/у"');
    }
  }

  const priceStr = await input('Стоимость: ');
  const price = parseFloat(priceStr);
  if (isNaN(price) || price <= 0) {
    console.log('❌ Неверная цена\n');
    return mainMenu();
  }

  const car = catalog.createCar(manufacturer, model, year, conditionInput as any, price);
  console.log(`\n✅ Добавлено (ID=${car.id})\n`);

  await mainMenu();
}

async function printAllCars(): Promise<void> {
  console.log('\n📦 Текущий каталог:\n');

  const cars = catalog.getAll();

  if (!cars.length) {
    console.log('Пусто\n');
  } else {
    cars.forEach(c => {
      console.log('------------------------------');
      console.log(`ID: ${c.id}`);
      console.log(`Марка: ${c.manufacturer}`);
      console.log(`Модель: ${c.model}`);
      console.log(`Год: ${c.year}`);
      console.log(`Состояние: ${c.condition}`);
      console.log(`Цена: ${c.price.toLocaleString()} ₽`);
    });
    console.log('------------------------------\n');
  }

  await mainMenu();
}

async function searchCar(): Promise<void> {
  const idStr = await input('\nВведите ID: ');
  const id = parseInt(idStr);

  if (isNaN(id) || id <= 0) {
    console.log('❌ Ошибка ID\n');
    return mainMenu();
  }

  const car = catalog.getById(id);

  if (!car) {
    console.log('❌ Не найдено\n');
  } else {
    console.log('\n🔎 Результат:');
    console.log(car);
    console.log('');
  }

  await mainMenu();
}

async function editCarFlow(): Promise<void> {
  const idStr = await input('\nID для редактирования: ');
  const id = parseInt(idStr);

  if (isNaN(id) || id <= 0) {
    console.log('❌ Ошибка ID\n');
    return mainMenu();
  }

  const car = catalog.getById(id);
  if (!car) {
    console.log('❌ Не найдено\n');
    return mainMenu();
  }

  const manufacturer = await input(`Марка (${car.manufacturer}): `);
  const model = await input(`Модель (${car.model}): `);

  const yearStr = await input(`Год (${car.year}): `);
  const year = yearStr.trim() ? parseInt(yearStr) : car.year;

  let conditionInput = '';
  while (conditionInput !== 'новая' && conditionInput !== 'б/у' && conditionInput !== '') {
    conditionInput = (await input(`Состояние (${car.condition}): `)).trim().toLowerCase();
  }

  const priceStr = await input(`Цена (${car.price}): `);
  const price = priceStr.trim() ? parseFloat(priceStr) : car.price;

  catalog.editCar(id, {
    manufacturer: manufacturer.trim() || car.manufacturer,
    model: model.trim() || car.model,
    year,
    condition: (conditionInput || car.condition) as any,
    price
  });

  console.log('\n✅ Обновлено\n');
  await mainMenu();
}

async function removeCarFlow(): Promise<void> {
  const idStr = await input('\nID для удаления: ');
  const id = parseInt(idStr);

  if (isNaN(id) || id <= 0) {
    console.log('❌ Ошибка ID\n');
    return mainMenu();
  }

  if (catalog.removeCar(id)) {
    console.log('🗑️ Удалено\n');
  } else {
    console.log('❌ Не найдено\n');
  }

  await mainMenu();
}

console.log('🚀 Запуск программы...\n');
mainMenu();