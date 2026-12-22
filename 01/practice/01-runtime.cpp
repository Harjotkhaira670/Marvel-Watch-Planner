#include <iostream>
#include <vector>

// Read 01-lesson.md first. Write your solution inside this function.
int totalMinutes(std::vector<int> runtimes) {
    return -1;  // Replace this placeholder with your code.
}

// The checks below run automatically. You can leave them as they are.
bool check(std::vector<int> runtimes, int expected) {
    int actual = totalMinutes(runtimes);
    if (actual != expected) {
        std::cout << "Expected " << expected << " minutes, got " << actual << ".\n";
        return false;
    }
    std::cout << "Passed! " << actual << " minutes.\n";
    return true;
}

int main() {
    if (!check({120, 95}, 215)) return 1;
    if (!check({}, 0)) return 1;
    if (!check({53}, 53)) return 1;
    if (!check({108, 137, 119}, 364)) return 1;
    std::cout << "All four checks passed!\n";
}
