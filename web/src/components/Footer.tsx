export function Footer() {
  return (
    <footer className="mt-16 border-t border-line py-6">
      <p className="mx-auto max-w-7xl px-4 text-center text-sm text-muted">
        Made by{" "}
        <a
          href="https://gerwint.live"
          target="_blank"
          rel="noopener noreferrer"
          className="text-aoc-green transition-colors hover:text-aoc-gold"
        >
          GerwinT
        </a>
        . Advent of Code is created by{" "}
        <a
          href="https://adventofcode.com/about"
          target="_blank"
          rel="noopener noreferrer"
          className="text-aoc-green transition-colors hover:text-aoc-gold"
        >
          Eric Wastl
        </a>
        .
      </p>
    </footer>
  );
}
