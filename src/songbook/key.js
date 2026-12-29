// Stars, levels and speeds are saved by song name. An invisible sign at the end of the name keeps
// an uploaded song with the same name apart from the one in the book. Never change it: saved stars depend on it.
const MARK = '\u2060';
export const keyOf = (song) => song.name + MARK;
