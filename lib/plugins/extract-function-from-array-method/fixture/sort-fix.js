const compareAges = (a, b) => a.age - b.age;
users.sort(compareAges);
const sorted = users.toSorted(compareAges);
