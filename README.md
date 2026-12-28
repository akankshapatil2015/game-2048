# 2048 Game Implementation

A 2048 game built with HTML, CSS, and JavaScript. Combine tiles of the same value until you reach 2048.

---

## Features

- **Keyboard and touch:** Play with the arrow keys, or swipe on a phone.
- **Responsive board:** The board shrinks to fit small screens.
- **Win screen:** Keep going after 2048, or start a new game.
- **Game over detection:** The game ends only when the board is full and no merge is left.
- **Animations:** Tiles slide, merge and pop in (turned off if the device asks for reduced motion).
- **Undo:** Take back up to 20 moves with the undo button or Ctrl+Z.
- **Saved progress:** The best score and current game are kept in the browser.
- **Score:** Every merge adds the new tile's value to the score.

---

## File Structure

```
|-- index.html     Page structure
|-- style.css      Styles
|-- game.js        Game rules (no page code)
|-- script.js      Drawing, keyboard, swipe and buttons
|-- game.test.js   Tests for the rules
|-- README.md
```

---

## How to Run

1. Clone the repository or download the project files.
2. Open `index.html` in any modern web browser.

To run the tests (Node.js 18 or later):

```
node --test
```

---

## Credits
Based on a 2048 version by Fabian Richter (01/2017). The game logic has since been rewritten.

---

## License
This project is open-source and available for anyone to use or modify.

---

## Contact
For questions or suggestions, feel free to reach out:
- **Name:** Akanksha Patil
- **Email:** [akankshapatil2015@gmail.com]
- **Portfolio:** [https://personal-portfolio-rgnrmvqbk-akankshapatil2015s-projects.vercel.app/](https://personal-portfolio-rgnrmvqbk-akankshapatil2015s-projects.vercel.app/)

