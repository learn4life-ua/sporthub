// У разі помилки редактор побачить назву файлу. Решта розділів працюватиме.
function checkContent(name, data) {
  function requireValue(ok, label) {
    if (!ok) throw new Error('Перевірте поле «' + label + '».');
  }
  function list(items, label, count) {
    requireValue(Array.isArray(items) && (count ? items.length === count : items.length > 0), label);
    return items;
  }
  function fields(row, keys) {
    for (const key of keys.split(' ')) requireValue(typeof row?.[key] === 'string' && row[key].trim(), key);
  }
  function records(items, label, keys) {
    const ids = new Set();
    for (const item of list(items, label)) {
      fields(item, keys);
      if (keys.split(' ').includes('id')) {
        requireValue(/^[a-z0-9_-]+$/.test(item.id) && !ids.has(item.id), 'id');
        ids.add(item.id);
      }
    }
    return items;
  }
  if (name.startsWith('nmk/')) {
    fields(data, 'id shortTitle subtitle');
    requireValue(data.id === name.slice(4), 'id');
    for (const item of records(data.components, 'components', 'id badge title summary')) {
      if (item.qaItems?.length) records(item.qaItems, 'qaItems', 'q a');
      if (item.link) requireValue(/^https:\/\/[^\s]+$/i.test(item.link), 'link');
    }
  }
  if (name === 'sections') records(data.sections, 'sections', 'id name short category categoryLabel schedule develops gear');
  if (name === 'challenges') records(data.challenges, 'challenges', 'title desc');
  if (name === 'daily-tips') records(data.tips, 'tips', 'title text');
  if (name === 'tips') {
    for (const tip of records(data.tips, 'tips', 'id category categoryLabel title summary')) list(tip.steps, 'steps');
  }
  if (name === 'safety/rules') {
    for (const place of records(data.locations, 'locations', 'id name')) list(place.rules, 'rules');
  }
  if (name === 'safety/first-aid') {
    for (const entry of records(data.protocols, 'protocols', 'id title tag')) {
      list(entry.doSteps, 'doSteps');
      list(entry.dontSteps, 'dontSteps');
    }
  }
  if (name === 'quiz' || name === 'safety/test') {
    list(data.questions, 'questions', name === 'safety/test' ? 5 : undefined);
    for (const item of data.questions) {
      fields(item, 'q explanation');
      list(item.options, 'options', 3);
      requireValue(Number.isInteger(item.answer) && item.answer >= 1 && item.answer <= 3, 'answer');
    }
  }
  if (name === 'timer') {
    for (const key of ['warmup', 'tabata', 'back']) {
      const preset = data[key];
      fields(preset, 'title description');
      for (const item of ['work', 'rest']) requireValue(Number.isInteger(preset[item]) && preset[item] > 0, item);
      records(preset.exercises, 'exercises', 'name tip');
    }
  }
  if (name === 'week') {
    for (const goal of ['endurance', 'strength', 'back', 'tone']) {
      list(data[goal], goal, 5);
      records(data[goal], goal, 'day task time');
    }
  }
  if (name === 'norms') {
    for (const group of ['male', 'female']) {
      for (const year of ['1', '2', '3', '4']) {
        for (const key of ['run100', 'jump', 'pushups', 'abs', 'flex']) {
          const label = [group, year, key].join(' / ');
          const values = list(data[group]?.[year]?.[key], label, 3);
          requireValue(values.every(Number.isFinite), label);
        }
      }
    }
  }
}
