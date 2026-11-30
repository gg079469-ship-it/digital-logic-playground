# Digital Logic & Flip-Flop Playground

A polished, interactive, zero-dependency learning tool for exploring combinational logic and sequential circuits. Switch gate inputs, step flip-flops through clock edges, inspect timing waveforms, and test your intuition with randomly generated practice questions.

## Features

### Combinational logic gates

- Simulate AND, OR, NOT, NAND, NOR, XOR, and XNOR gates.
- Toggle inputs and watch the SVG circuit's input and output wires update live.
- Inspect the Boolean expression, output state, and complete truth table. The active input row is highlighted automatically.
- The unused second input is hidden when NOT is selected.

### Sequential flip-flops

- Explore SR, D, JK, and T flip-flops with input controls specific to each type.
- Trigger a positive clock edge to update `Q(t+1)`, `Q`, and the complemented output `Q'`.
- Use asynchronous active-low PRESET and CLEAR controls. The simulator asserts the corresponding input low while applying the state change immediately.
- See a warning when the SR forbidden input combination (`S = 1`, `R = 1`) is applied. For display purposes, the simulator holds the previous `Q` while marking the next state invalid.
- Review live characteristic and excitation tables, with the current transition highlighted when its excitation inputs match.
- View a canvas timing diagram of the last 12 clock cycles, including CLK, active inputs, and Q. Reset the waveform history whenever you like.

### Exam quiz mode

- Get a random gate-output or flip-flop next-state question.
- Answer `0`, `1`, or `Invalid`; see the correct answer and a brief, step-by-step explanation.
- Track your score and current streak.

## Tech stack

- HTML5
- CSS (responsive layout and dark circuit-inspired theme)
- Vanilla JavaScript (SVG circuit rendering, Boolean logic, and HTML5 Canvas waveforms)

No build step, package manager, external library, network request, or server is required.

## Run locally

1. Download or clone this project.
2. Open `index.html` in a modern browser.

For a local HTTP server, run Python's built-in static server from the project directory:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Deploy to GitHub Pages

1. Create a GitHub repository and add `index.html`, `style.css`, `script.js`, and `README.md` to its root.
2. Push the files to your repository's default branch.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the default branch and the `/(root)` folder, then click **Save**.
6. Wait for the deployment to finish. GitHub Pages will show the published URL in the Pages settings.

## Learning notes

- `X` in the excitation table means either input value is acceptable for that transition.
- The SR latch/flip-flop's `S = R = 1` combination is shown as invalid; physical behavior depends on the specific circuit implementation.
- The timing diagram records a complete low-high-low clock pulse for each button press. Input and Q values represent the captured state for that cycle.
