const quizTopic = {
  chooseItem: "Выберите произведение этого писателя",
  chooseSubject: "Выберите автора произведения",
  subjects: writers.map(({ name, works }) => ({
    name,
    items: works.map((work) => {
      const { title, hint } = typeof work === "string" ? { title: work } : work;
      const quoted = "«" + title.replace(/«/g, "„").replace(/»/g, "“") + "»";
      return { title, label: hint ? quoted + " — " + hint : quoted };
    }),
  })),
};
