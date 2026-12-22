# Lesson 1 — Keeping a running total in C++

### Learn how a loop updates a value

Imagine you have 300 minutes to watch Spider-Man movies. *Homecoming* takes 133 minutes and *Far From Home* takes 129. How many minutes will you have left?

```cpp
#include <vector>

int minutesLeft(int budget, std::vector<int> runtimes) {
    int remaining = budget;

    for (int minutes : runtimes) {
        remaining -= minutes;
    }

    return remaining;
}
```

- `int` represents a whole number. The first `int` in the function declaration tells you the function returns a whole number.
- `std::vector<int>` holds a list of whole numbers. Each number here is one movie’s length in minutes.
- Read `for (int minutes : runtimes)` as “for each number in runtimes, call that number minutes.” The loop runs once per movie.
- `remaining -= minutes` means `remaining = remaining - minutes`. The variable lives outside the loop so it remembers the previous result.
- `return` sends the result back to the caller. It goes after the loop so every movie counts.

### Trace the example

For `minutesLeft(300, {133, 129})`, follow the value of `remaining` after each step.

| Step | Calculation | Remaining |
|---|---|---|
| Start | Initial budget | 300 |
| Homecoming | 300 − 133 | 167 |
| Far From Home | 167 − 129 | 38 |

Before moving on, predict what `minutesLeft(300, {})` will return. How many times does the loop run?

### Try it yourself

Open [01-runtime.cpp](01-runtime.cpp). Write `totalMinutes` to calculate how much time the movies **take altogether**. You only get the list of runtimes. Decide what value to start with and how to update it for each movie.

| Input | Expected return |
|---|---|
| `{120, 95}` | 215 |
| `{}` | 0 |
| `{53}` | 53 |
| `{108, 137, 119}` | 364 |

### Check your work

Save the file and run `npm run practice` in the project folder. The starter returns −1 so you can see the first check fail. Replace that line with your own code.

To use the C++ compiler directly, run these commands from the project folder.

```sh
clang++ -std=c++17 -Wall practice/01-runtime.cpp -o practice/runner
./practice/runner
```
