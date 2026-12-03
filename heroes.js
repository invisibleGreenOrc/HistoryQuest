const quizTopic = (() => {
  function normalize(text) {
    return text.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  }

  const aliases = new Map([
    ["Александр I", "Александр Павлович"],
    ["Алексей Степанович Багров", "Алексей Степанович"],
    ["Иван IV", "Иван Грозный", "Иоанн Грозный"],
    ["Фёдор Иоаннович", "Феодор Иоаннович"],
    ["Фёдор Годунов", "Феодор Годунов"],
  ].flatMap(([name, ...variants]) => variants.map((variant) => [normalize(variant), normalize(name)])));

  function containsName(text, name) {
    return ` ${text} `.includes(` ${name} `);
  }

  function characterKey(name, work) {
    if (containsName(name, "рассказчик") || name === "повествователь") return "рассказчик";
    if (name.startsWith("лирический ")) return "лирический герой";
    if (name === "царевич федор" && work === "Смерть Иоанна Грозного") return "федор иоаннович";
    if (name === "царевич федор" && work === "Царь Борис") return "федор годунов";
    return aliases.get(name) ?? name;
  }

  function makeCharacter({ name, description, gender, kind = "person" }, work) {
    const forms = name.replace(/\s*\((?:образ|автор-критик|герой разбираемой пьесы)\)/iu, "")
      .split(/[,()]/u).map(normalize).filter(Boolean);
    const key = characterKey(forms[0], work);
    // The two tsareviches have the same visible label and should not appear in consecutive rounds.
    const repeatKey = forms[0] === "царевич федор" ? "федор иоаннович" : key;
    return { name, description, gender, kind, forms, key, repeatKey, clue: normalize(description) };
  }

  function hasOverlappingName(first, second) {
    return first.key === second.key || first.forms.some((name) => second.forms.some((other) =>
      containsName(name, other) || containsName(other, name)
    ));
  }

  function wordForms(word) {
    const stem = word.replace(/^(.{3,}?)(?:ами|ями|ого|его|ому|ему|ыми|ими|ах|ях|ом|ем|ов|ев|ой|ей|[аяыиеую])$/u, "$1");
    return [word, stem];
  }

  const commonRoles = new Set(["автор", "герой", "образ", "рассказчик"]);

  function storyContext(author, work, characters) {
    const titleWords = new Set(normalize(work).split(" ").flatMap(wordForms));
    const surname = normalize(author).split(" ").at(-1);
    const hideTitle = characters.some(({ forms }) => {
      const nameWords = forms.flatMap((form) => form.split(" "));
      return nameWords.some((word) =>
        word.length >= 3 && !commonRoles.has(word) && wordForms(word).some((variant) => titleWords.has(variant))
      );
    });
    const hideAuthor = characters.some(({ forms }) => forms.some((name) => containsName(name, surname)));

    const quotedWork = `«${work.replace(/«/g, "„").replace(/»/g, "“")}»`;
    const source = `${author} · ${quotedWork}`;
    const context = [hideAuthor ? "" : author, hideTitle ? "" : quotedWork].filter(Boolean).join(" · ");
    return { context, source: context === source ? "" : source };
  }

  const stories = window.HEROES_DATA.map(({ author, work, characters }) => {
    const cast = characters.map((character) => makeCharacter(character, work));
    const eligible = cast.filter((hero) => hero.kind !== "other" &&
      (hero.gender === "male" || hero.gender === "female"));
    return { author, characters: eligible, ...storyContext(author, work, cast) };
  });
  const heroes = new Map();

  for (const story of stories) {
    for (const hero of story.characters) {
      if (story.characters.some((other) => other.key !== hero.key && other.clue === hero.clue)) continue;

      if (!heroes.has(hero.repeatKey)) heroes.set(hero.repeatKey, []);
      heroes.get(hero.repeatKey).push({ hero, story });
    }
  }

  function chooseOptions(hero, story, shuffle) {
    const options = [hero];

    function addCharacters(otherStory) {
      for (const candidate of shuffle(otherStory.characters)) {
        if (candidate.gender !== hero.gender || candidate.kind !== hero.kind) continue;
        if (candidate.clue === hero.clue || options.some((option) => option.key === candidate.key)) continue;
        if (otherStory !== story && [...story.characters, ...options].some((other) => hasOverlappingName(other, candidate))) {
          continue;
        }
        options.push(candidate);
        if (options.length === 4) return;
      }
    }

    addCharacters(story);
    if (options.length === 4) return options;

    const sameAuthor = stories.filter((other) => other !== story && other.author === story.author);
    for (const other of shuffle(sameAuthor)) {
      addCharacters(other);
      if (options.length === 4) return options;
    }

    const otherAuthors = stories.filter((other) => other.author !== story.author);
    for (const other of shuffle(otherAuthors)) {
      addCharacters(other);
      if (options.length === 4) return options;
    }
    return options;
  }

  return {
    subjects: [...heroes.values()],
    makeQuestion(subject, { pick, shuffle }) {
      const { hero, story } = pick(subject);
      const options = shuffle(chooseOptions(hero, story, shuffle).map((candidate) => candidate.name));

      return {
        text: hero.description,
        context: story.context,
        source: story.source,
        instruction: "Выберите героя по описанию",
        correct: hero.name,
        options,
      };
    },
  };
})();
