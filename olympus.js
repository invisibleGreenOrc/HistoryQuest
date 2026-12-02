const gods = [
  { name: "Зевс", description: "Небо, гром и молнии, верховный владыка" },
  { name: "Аполлон", description: "Солнечный свет, покровитель искусств" },
  { name: "Арес", description: "Бог кровавой и жестокой войны" },
  { name: "Гера", description: "Покровительница брака и семьи" },
  { name: "Афина", description: "Мудрость, знания и справедливая война" },
  { name: "Гефест", description: "Бог огня, кузнечного дела и ремесел" },
  { name: "Посейдон", description: "Владыка моря, повелитель бурь" },
  { name: "Афродита", description: "Богиня красоты и любви" },
  { name: "Дионис", description: "Виноделие и растительность" },
  { name: "Деметра", description: "Богиня плодородия и земледелия" },
  { name: "Артемида", description: "Охота и все живое в лесах и поля" },
  { name: "Гестия", description: "Богиня домашнего очага и мира" },
];

const quizTopic = {
  chooseItem: "Выберите описание",
  chooseSubject: "Выберите имя",
  subjects: gods.map(({ name, description }) => ({
    name,
    items: [{ title: description, label: description }],
  })),
};
