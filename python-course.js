// Python from the Ground Up — converted from python-course.md (source of truth).
// Edit the markdown, re-run the converter, or edit here directly.
export const pythonUnits = [
 {
  "id": "unit-1",
  "num": 1,
  "title": "Unit 1: Start",
  "project": false,
  "lessonIds": [
   "your-first-program",
   "reading-error-messages",
   "variables-and-types",
   "strings-and-f-strings",
   "formatting-a-receipt"
  ]
 },
 {
  "id": "unit-2",
  "num": 2,
  "title": "Unit 2: Decisions and Loops",
  "project": false,
  "lessonIds": [
   "booleans",
   "if-elif-and-else",
   "for-loops",
   "while-loops",
   "nested-loops-break-and-continue"
  ]
 },
 {
  "id": "unit-3",
  "num": 3,
  "title": "Unit 3: Functions",
  "project": false,
  "lessonIds": [
   "defining-and-calling-functions",
   "parameters-and-arguments",
   "return-values",
   "scope",
   "splitting-a-problem-into-functions",
   "returning-early",
   "loops-inside-functions"
  ]
 },
 {
  "id": "unit-4",
  "num": 4,
  "title": "Unit 4: Lists and Friends",
  "project": false,
  "lessonIds": [
   "lists",
   "slicing-and-list-methods",
   "tuples-and-unpacking",
   "dictionaries",
   "sets",
   "searching-filtering-and-totaling",
   "lists-inside-lists"
  ]
 },
 {
  "id": "unit-5",
  "num": 5,
  "title": "Unit 5: When Things Break, and Unwritten Rules",
  "project": false,
  "lessonIds": [
   "writing-readable-code",
   "handling-exceptions",
   "reading-and-writing-files",
   "debugging-step-by-step",
   "unwritten-rules-of-safe-code"
  ]
 },
 {
  "id": "midpoint-project-build-your-own-tool",
  "num": 99,
  "title": "Midpoint Project: Build Your Own Tool",
  "project": true,
  "lessonIds": [
   "midpoint-project-build-your-own-tool"
  ]
 },
 {
  "id": "unit-6",
  "num": 6,
  "title": "Unit 6: Classes",
  "project": false,
  "lessonIds": [
   "classes-and-objects",
   "methods",
   "the-str-method",
   "inheritance",
   "composition-and-dataclasses"
  ]
 },
 {
  "id": "unit-7",
  "num": 7,
  "title": "Unit 7: Modules",
  "project": false,
  "lessonIds": [
   "imports-and-the-standard-library",
   "importing-specific-names",
   "writing-your-own-module",
   "pip-and-virtual-environments",
   "organizing-a-project"
  ]
 },
 {
  "id": "unit-8",
  "num": 8,
  "title": "Unit 8: Testing",
  "project": false,
  "lessonIds": [
   "assert",
   "pytest",
   "testing-edge-cases",
   "writing-tests-first",
   "testing-a-larger-problem"
  ]
 },
 {
  "id": "unit-9",
  "num": 9,
  "title": "Unit 9: Data Structures",
  "project": false,
  "lessonIds": [
   "big-o-basics",
   "stacks",
   "queues",
   "linked-lists",
   "hash-tables",
   "trees",
   "graphs-and-breadth-first-search"
  ]
 },
 {
  "id": "unit-10",
  "num": 10,
  "title": "Unit 10: Functional Style",
  "project": false,
  "lessonIds": [
   "list-comprehensions",
   "dictionary-and-set-comprehensions",
   "map-filter-and-lambda",
   "generators",
   "generator-pipelines"
  ]
 },
 {
  "id": "final-project-make-something-of-your-own",
  "num": 99,
  "title": "Final Project: Make Something of Your Own",
  "project": true,
  "lessonIds": [
   "final-project-make-something-of-your-own"
  ]
 }
];

export const pythonLessons = [
 {
  "id": "your-first-program",
  "num": "1.1",
  "title": "Your First Program",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A program is a list of instructions for a computer. Python reads those instructions from top to bottom and carries them out one at a time.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A program is a list of instructions for a computer. Python reads those instructions from top to bottom and carries them out one at a time."
     }
    ]
   },
   {
    "heading": "Showing text",
    "blocks": [
     {
      "p": "The first instruction to learn is `print()`, which displays something on the screen."
     },
     {
      "code": "print(\"Good morning.\")\nprint(\"The coffee is ready.\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Good morning.\nThe coffee is ready."
     },
     {
      "p": "Each line has three parts:"
     },
     {
      "list": [
       "`print` is the name of the instruction.",
       "The parentheses hold what you want to display.",
       "The quotation marks show that the contents are text."
      ]
     },
     {
      "p": "A piece of text in quotation marks is called a **string**. You may use single or double quotes, but the closing quote must match the opening one. Without quotes, Python would try to read `Good morning` as instructions and fail."
     }
    ]
   },
   {
    "heading": "Running a file",
    "blocks": [
     {
      "p": "Save the code as `morning.py`. In a terminal, move to the folder that holds the file and type `python morning.py`. Some computers use `python3` instead."
     },
     {
      "p": "The order of the lines is the order of the output. If you swap the two lines, the coffee message appears first. Python never rearranges your instructions or guesses what you intended, which is why programming rewards precision."
     }
    ]
   },
   {
    "heading": "What Python ignores",
    "blocks": [
     {
      "p": "A line beginning with `#` is a **comment**. Python skips it, so you can leave notes for whoever reads the file, including yourself."
     },
     {
      "code": "# Shown when the app opens\nprint(\"Welcome back.\")\nprint()\nprint(\"You have no new messages.\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Welcome back.\n\nYou have no new messages."
     },
     {
      "p": "An empty `print()` produces a blank line. Blank lines **in your code** are different: they make the file easier to read but do not appear in the output. Spaces inside quotation marks, however, are part of the string and are displayed exactly as typed. Get into the habit of running your program after every few lines, so that a mistake is found while you still remember what you changed."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Print the three lines shown below, in order.",
   "starter": "",
   "expected": "Hi Jake,\nI'm at the library.\nPlease pick up milk.",
   "hint": "Use one `print()` per line, with double quotes because of the apostrophe."
  },
  "unitId": "unit-1",
  "unitTitle": "Unit 1: Start"
 },
 {
  "id": "reading-error-messages",
  "num": "1.2",
  "title": "Reading Error Messages",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Every programmer sees error messages daily. An error message is information: it tells you what Python could not do and where it noticed the problem.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Every programmer sees error messages daily. An error message is information: it tells you what Python could not do and where it noticed the problem."
     }
    ]
   },
   {
    "heading": "Anatomy of an error",
    "blocks": [
     {
      "code": "print(\"See you at 8)"
     },
     {
      "p": "Terminal:"
     },
     {
      "output": "  File \"note.py\", line 1\n    print(\"See you at 8)\n          ^\nSyntaxError: unterminated string literal (detected at line 1)"
     },
     {
      "p": "Read the last line first. `SyntaxError` is the kind of error, and the text after it describes the cause: a string was opened and never closed. The lines above give the file, the line number and a marker pointing to the spot."
     }
    ]
   },
   {
    "heading": "Two kinds of error",
    "blocks": [
     {
      "p": "A **syntax error** breaks the grammar of Python. The file cannot be understood, so none of it runs."
     },
     {
      "p": "A **runtime error** happens while the program is running. Earlier lines execute normally, then Python stops."
     },
     {
      "code": "print(\"Start\")\nPrint(\"End\")"
     },
     {
      "p": "Here `Start` appears, followed by a `NameError`. Python treats uppercase and lowercase letters as different, so `Print` is an unknown name."
     },
     {
      "p": "The reported line is where Python **noticed** the problem. With a missing bracket, the real mistake may be a line earlier. Fix one error, run the file again and read the new message before changing anything else."
     }
    ]
   },
   {
    "heading": "A process for fixing errors",
    "blocks": [
     {
      "p": "When a program fails, resist changing several things at once. First, read the final line and say in your own words what it means. Second, go to the reported line and compare it, character by character, with what you intended. Third, make one change and run the file again."
     },
     {
      "p": "A new error after a fix is often progress. Python can report only the first syntax problem it cannot get past, so solving one may reveal the next. Three messages you will meet early are `SyntaxError` for broken grammar, `NameError` for an unknown name and `TypeError` for an operation that does not suit a value's type. You do not need to memorize them. You need to read them, because the description after the error name usually points to the fix."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Fix this code so that it runs.",
   "starter": "print(\"Running late.\")\nprint(\"Order without me)\nPrint(\"Just a black coffee.\")\nprint(\"Back in ten.\"",
   "expected": "Running late.\nOrder without me\nJust a black coffee.\nBack in ten.",
   "hint": "Check quotes, capital letters and parentheses."
  },
  "unitId": "unit-1",
  "unitTitle": "Unit 1: Start"
 },
 {
  "id": "variables-and-types",
  "num": "1.3",
  "title": "Variables and Types",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Programs need to remember values. A variable is a name that refers to a value, so you can use the value again by using the name.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Programs need to remember values. A **variable** is a name that refers to a value, so you can use the value again by using the name."
     }
    ]
   },
   {
    "heading": "Creating variables",
    "blocks": [
     {
      "code": "city = \"Denver\"\nage = 19\nheight_m = 1.8\nhas_car = False\n\nprint(city)\nprint(age + 1)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Denver\n20"
     },
     {
      "p": "The `=` sign **assigns** the value on the right to the name on the left. It does not state that the two sides are equal. Notice that `city` has no quotes inside `print()`: you want the value stored under that name, not the word itself."
     }
    ]
   },
   {
    "heading": "Types",
    "blocks": [
     {
      "p": "Every value has a **type**, which decides what you can do with it."
     },
     {
      "list": [
       "`str`: text, such as `\"Denver\"`",
       "`int`: a whole number, such as `19`",
       "`float`: a number with a decimal point, such as `1.8`",
       "`bool`: either `True` or `False`"
      ]
     },
     {
      "code": "age = 19\nprint(type(age))\nprint(2 + 2)\nprint(\"2\" + \"2\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "<class 'int'>\n4\n22"
     },
     {
      "p": "Adding numbers does arithmetic. Adding strings joins them. Adding a string to a number raises a `TypeError`, because Python will not guess which you meant. Convert deliberately with `int()`, `float()` or `str()`."
     }
    ]
   },
   {
    "heading": "Arithmetic with numbers",
    "blocks": [
     {
      "code": "slices = 17\npeople = 5\n\nprint(slices / people)\nprint(slices // people)\nprint(slices % people)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "3.4\n3\n2"
     },
     {
      "p": "`+`, `-` and `*` add, subtract and multiply. `/` divides and always gives a `float`. `//` divides and drops the fraction, which tells you how many whole slices each person gets. `%` gives the **remainder**, the slices left over."
     },
     {
      "p": "A variable can be reassigned at any time. In `age = age + 1`, Python first works out the right side using the current value, then points the name at the result. Names may contain letters, digits and underscores, but cannot begin with a digit or contain spaces."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Create `name` with the value `\"Emily\"` and `age` with the value 19, increase `age` by 1 and print both on one line.",
   "starter": "",
   "expected": "Emily 20",
   "hint": "`print()` accepts several values separated by commas."
  },
  "unitId": "unit-1",
  "unitTitle": "Unit 1: Start"
 },
 {
  "id": "strings-and-f-strings",
  "num": "1.4",
  "title": "Strings and f-Strings",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Text often needs to include values that change. An f-string lets you write a sentence with slots that Python fills in.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Text often needs to include values that change. An **f-string** lets you write a sentence with slots that Python fills in."
     }
    ]
   },
   {
    "heading": "Filling the slots",
    "blocks": [
     {
      "code": "name = \"Tyler\"\ncups = 3\nprice = 4\n\nprint(f\"{name} bought {cups} coffees for ${cups * price}.\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Tyler bought 3 coffees for $12."
     },
     {
      "p": "The `f` before the opening quote turns the feature on. Anything inside `{}` is treated as Python, worked out and placed into the text. The dollar sign is outside the braces, so it is printed as written. Without the `f`, you would see the braces themselves."
     }
    ]
   },
   {
    "heading": "Asking for input",
    "blocks": [
     {
      "p": "The `input()` function shows a message, waits for the person to type, and returns what was typed."
     },
     {
      "code": "name = input(\"Your name: \")\nprint(f\"Welcome, {name}.\")"
     },
     {
      "p": "`input()` always returns a **string**, even when the person types digits. To calculate with it, convert it first:"
     },
     {
      "code": "cups = int(input(\"How many cups? \"))"
     }
    ]
   },
   {
    "heading": "String methods",
    "blocks": [
     {
      "p": "A **method** is an action that belongs to a value, written after a dot."
     },
     {
      "code": "title = \"  the great gatsby \"\nprint(title.strip().title())"
     },
     {
      "p": "Output:"
     },
     {
      "output": "The Great Gatsby"
     },
     {
      "p": "`strip()` removes spaces from both ends. `title()` capitalizes each word. `upper()` and `lower()` change the case of every letter."
     }
    ]
   },
   {
    "heading": "Choosing quotes and special characters",
    "blocks": [
     {
      "p": "If a string contains an apostrophe, surround it with double quotes: `\"Tyler's order\"`. Inside a string, `\\n` starts a new line."
     },
     {
      "code": "name = \"Tyler\"\nprint(f\"{name}'s order:\\nOne latte\")\nprint(len(name))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Tyler's order:\nOne latte\n5"
     },
     {
      "p": "`len()` gives the number of characters. String methods return a **new** string and leave the original unchanged, so `name.upper()` has no lasting effect unless you store or display the result, as in `name = name.upper()`. This is a frequent source of confusion, because the line runs without any error and yet appears to do nothing."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Set `name` to `\"Tyler\"` and `bagels` to 4, then use an f-string to print what he owes at $2 per bagel.",
   "starter": "",
   "expected": "Tyler owes $8 for 4 bagels.",
   "hint": "Calculate the total inside the braces."
  },
  "unitId": "unit-1",
  "unitTitle": "Unit 1: Start"
 },
 {
  "id": "formatting-a-receipt",
  "num": "1.5",
  "title": "Formatting a Receipt",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A receipt is easy to read because names line up on one side, prices line up on the other and every price shows cents. F-strings can do all of this.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A receipt is easy to read because names line up on one side, prices line up on the other and every price shows cents. F-strings can do all of this."
     }
    ]
   },
   {
    "heading": "Format specifications",
    "blocks": [
     {
      "p": "A colon inside the braces introduces a **format specification**, a short instruction about how to display a value."
     },
     {
      "code": "item = \"Bagel\"\nprice = 2.5\n\nprint(f\"{item:<10}${price:>6.2f}\")\nprint(\"-\" * 17)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Bagel     $  2.50\n-----------------"
     },
     {
      "p": "Each specification reads as follows:"
     },
     {
      "list": [
       "`<10` places the value on the left of a space 10 characters wide.",
       "`>6` places it on the right of a space 6 characters wide.",
       "`.2f` shows a number with exactly two decimal places."
      ]
     },
     {
      "p": "The last line repeats a string by multiplying it."
     }
    ]
   },
   {
    "heading": "Display and value",
    "blocks": [
     {
      "p": "Formatting changes how a value looks, not what it is. `price` is still `2.5` after printing."
     }
    ]
   },
   {
    "heading": "Totals and tax",
    "blocks": [
     {
      "p": "Store each fact once and calculate everything else from it."
     },
     {
      "code": "subtotal = 2.5 + 4.75\ntax = subtotal * 0.08\nprint(f\"Total: ${subtotal + tax:.2f}\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Total: $7.83"
     },
     {
      "p": "If you typed `7.83` yourself, it would be wrong as soon as a price changed, and Python would not warn you."
     }
    ]
   },
   {
    "heading": "Building the layout",
    "blocks": [
     {
      "p": "It helps to design the widest row first. Decide how many characters each column needs, then use those widths on every line, including headings."
     },
     {
      "code": "print(f\"{'ITEM':<10}{'PRICE':>7}\")\nprint(f\"{'Latte':<10}{4.75:>7.2f}\")\nprint(f\"{'Muffin':<10}{3:>7.2f}\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "ITEM        PRICE\nLatte        4.75\nMuffin       3.00"
     },
     {
      "p": "The heading uses the same widths as the rows, so the columns agree. `3` is displayed as `3.00` because the specification asks for two decimals. If a name is longer than its width, Python does not cut it off. The row simply stretches and pushes the next column aside, so choose a width that fits your longest item."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Print a receipt for a $4.50 latte and a $3 muffin, including the calculated total.",
   "starter": "",
   "expected": "Latte     $  4.50\nMuffin    $  3.00\nTotal     $  7.50",
   "hint": "Use `<10` for names and `>6.2f` for prices."
  },
  "unitId": "unit-1",
  "unitTitle": "Unit 1: Start"
 },
 {
  "id": "booleans",
  "num": "2.1",
  "title": "Booleans",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Programs make decisions by asking questions with two possible answers. Python represents those answers with the Boolean values `True` and `False`.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Programs make decisions by asking questions with two possible answers. Python represents those answers with the **Boolean** values `True` and `False`."
     }
    ]
   },
   {
    "heading": "Comparisons",
    "blocks": [
     {
      "code": "temperature = 60\n\nprint(temperature < 65)\nprint(temperature == 70)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "True\nFalse"
     },
     {
      "p": "The comparison operators are `<`, `>`, `<=`, `>=`, `==` (equal to) and `!=` (not equal to). A single `=` assigns a value, while a double `==` asks whether two values are equal."
     }
    ]
   },
   {
    "heading": "Combining conditions",
    "blocks": [
     {
      "p": "Three words join or reverse conditions:"
     },
     {
      "list": [
       "`and` is true when both sides are true.",
       "`or` is true when at least one side is true.",
       "`not` reverses a Boolean."
      ]
     },
     {
      "code": "temperature = 60\nraining = False\n\nneeds_jacket = temperature < 65 or raining\ngood_for_walk = temperature > 50 and not raining\nprint(needs_jacket, good_for_walk)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "True True"
     },
     {
      "p": "Names such as `needs_jacket` read like statements, which makes later decisions easy to follow."
     },
     {
      "p": "Each side of `and` or `or` must be a complete condition. Write `day == \"Saturday\" or day == \"Sunday\"`. The shorter `day == \"Saturday\" or \"Sunday\"` is valid Python but always counts as true."
     }
    ]
   },
   {
    "heading": "Comparing text",
    "blocks": [
     {
      "p": "Strings can be compared too, and the comparison is exact."
     },
     {
      "code": "answer = \"Yes \"\n\nprint(answer == \"yes\")\nprint(answer.strip().lower() == \"yes\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "False\nTrue"
     },
     {
      "p": "The first comparison fails because of the capital letter and the trailing space. Cleaning input with `strip()` and `lower()` before comparing is a standard habit, since people rarely type exactly what you expect."
     },
     {
      "p": "Python also allows a chained range check such as `18 <= age < 65`, which means both comparisons must be true. When a condition grows long, give its parts names and combine the names. This costs an extra line and makes the logic far easier to verify."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "With `age = 20` and `has_ticket = True`, print a Boolean named `can_enter` that requires an age of at least 18 and a ticket.",
   "starter": "",
   "expected": "True",
   "hint": "Join the two conditions with `and`."
  },
  "unitId": "unit-2",
  "unitTitle": "Unit 2: Decisions and Loops"
 },
 {
  "id": "if-elif-and-else",
  "num": "2.2",
  "title": "if, elif and else",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A Boolean becomes useful when the program acts on it. An `if` statement runs a block of code only when its condition is true.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A Boolean becomes useful when the program acts on it. An `if` statement runs a block of code only when its condition is true."
     }
    ]
   },
   {
    "heading": "Choosing one path",
    "blocks": [
     {
      "code": "battery = 35\n\nif battery < 20:\n    print(\"Charge now.\")\nelif battery < 50:\n    print(\"Charge soon.\")\nelse:\n    print(\"You're fine.\")\n\nprint(\"Done.\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Charge soon.\nDone."
     },
     {
      "list": [
       "`if` checks the first condition.",
       "`elif`, short for \"else if\", is checked only when those above were false.",
       "`else` handles every remaining case."
      ]
     },
     {
      "p": "The colon introduces a block, and **indentation** shows which lines belong to it. `print(\"Done.\")` is not indented, so it runs regardless of the decision."
     }
    ]
   },
   {
    "heading": "Order matters",
    "blocks": [
     {
      "p": "Python takes the **first** true branch and skips the rest. With a battery of 10, both conditions are true, but only `Charge now.` appears. If `battery < 50` came first, the urgent message could never run. No error would be reported, so check the order yourself."
     },
     {
      "p": "Test the boundary values too. At exactly 20, `battery < 20` is false."
     }
    ]
   },
   {
    "heading": "Separate decisions",
    "blocks": [
     {
      "p": "An `if`, `elif`, `else` chain makes **one** choice. Two independent `if` statements make two."
     },
     {
      "code": "total = 60\nmember = True\n\nif total > 50:\n    print(\"Free shipping\")\nif member:\n    print(\"Member discount\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Free shipping\nMember discount"
     },
     {
      "p": "Both messages appear because each condition is checked on its own. Had the second been an `elif`, only the first message would show. Before writing a condition, decide whether the cases exclude one another. If they do, use a chain. If several can be true at once, use separate statements. A block may also contain another `if`, though deep nesting quickly becomes hard to follow."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Set `hour = 14` and use `if`, `elif` and `else` to print `Good morning` (5 to 11), `Good afternoon` (12 to 16), `Good evening` (17 to 21) or `Good night`.",
   "starter": "",
   "expected": "Good afternoon",
   "hint": "A chained comparison such as `5 <= hour <= 11` works."
  },
  "unitId": "unit-2",
  "unitTitle": "Unit 2: Decisions and Loops"
 },
 {
  "id": "for-loops",
  "num": "2.3",
  "title": "for Loops",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "When a task repeats, you do not need to write it again and again. A for loop runs a block once for each item in a sequence.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "When a task repeats, you do not need to write it again and again. A **for loop** runs a block once for each item in a sequence."
     }
    ]
   },
   {
    "heading": "Counting with range",
    "blocks": [
     {
      "code": "for day in range(1, 4):\n    print(f\"Day {day}\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Day 1\nDay 2\nDay 3"
     },
     {
      "p": "On each pass, called an **iteration**, `day` takes the next value. `range(1, 4)` starts at 1 and stops **before** 4. With one argument, `range(3)` produces 0, 1 and 2."
     },
     {
      "p": "A loop can also visit the characters of a string: `for letter in \"Austin\":`."
     }
    ]
   },
   {
    "heading": "Running totals",
    "blocks": [
     {
      "p": "To add values as you go, create a variable before the loop and update it inside."
     },
     {
      "code": "total = 0\nfor day in range(1, 4):\n    total += day * 10\n    print(f\"Day {day}: {total} pages\")\n\nprint(f\"Total: {total}\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Day 1: 10 pages\nDay 2: 30 pages\nDay 3: 60 pages\nTotal: 60"
     },
     {
      "p": "`total += n` means `total = total + n`. Placement matters: a line before the loop runs once, a line inside runs every iteration and a line after runs once at the end. Creating `total` inside the loop would reset it each time."
     }
    ]
   },
   {
    "heading": "Controlling the range",
    "blocks": [
     {
      "p": "`range` accepts an optional third argument, the **step**, which sets the distance between numbers."
     },
     {
      "code": "for number in range(10, 0, -3):\n    print(number)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "10\n7\n4\n1"
     },
     {
      "p": "A negative step counts downward, and the stop value is still excluded. When you only want to repeat something and do not need the number, it is customary to name the loop variable `_`, as in `for _ in range(3):`. After a loop ends, the loop variable keeps its final value, but relying on that makes code harder to read. If you need a result from the loop, store it deliberately in a variable of its own."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Josh reads `day * 5` pages each day. Use a `for` loop to print the running total for days 1 to 7.",
   "starter": "",
   "expected": "Day 1: 5\nDay 2: 15\nDay 3: 30\nDay 4: 50\nDay 5: 75\nDay 6: 105\nDay 7: 140",
   "hint": "Create the total before the loop."
  },
  "unitId": "unit-2",
  "unitTitle": "Unit 2: Decisions and Loops"
 },
 {
  "id": "while-loops",
  "num": "2.4",
  "title": "while Loops",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A `for` loop suits a known number of repetitions. When you do not know how many you need, use a while loop, which repeats as long as a condition stays true.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A `for` loop suits a known number of repetitions. When you do not know how many you need, use a **while loop**, which repeats as long as a condition stays true."
     }
    ]
   },
   {
    "heading": "How it works",
    "blocks": [
     {
      "code": "pages_left = 90\nevenings = 0\n\nwhile pages_left > 0:\n    pages_left -= 40\n    evenings += 1\n\nprint(evenings)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "3"
     },
     {
      "p": "Python checks the condition, runs the body and checks again. When the condition becomes false, it continues below the loop. If it is false at the start, the body never runs."
     },
     {
      "p": "On the third evening, `pages_left` becomes -30. The loop still ends because the condition asks whether it is above zero. A condition of `pages_left != 0` would skip past zero and repeat forever."
     }
    ]
   },
   {
    "heading": "Infinite loops",
    "blocks": [
     {
      "p": "Something in the body must move the program toward the exit. If a program seems stuck, press Ctrl+C to stop it, then ask which value should have changed."
     },
     {
      "p": "A helpful habit is to **trace** a loop: write each variable in a column and fill in its value for the first few iterations. This exposes mistakes where a loop runs one time too many or too few."
     }
    ]
   },
   {
    "heading": "Repeating until the input is right",
    "blocks": [
     {
      "p": "A `while` loop is well suited to asking a question until the answer is acceptable."
     },
     {
      "code": "answer = \"\"\nwhile answer != \"yes\":\n    answer = input(\"Ready? Type yes: \").strip().lower()\nprint(\"Starting.\")"
     },
     {
      "p": "The number of attempts is unknown in advance, which is exactly why `for` would be awkward here. The variable is given a starting value before the loop so that the first check has something to examine. Another common form is `while True:` with a `break` in the body, explained in the next lesson. Use it when the decision to stop naturally happens in the middle of the loop, after some work has already been done."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Lauren saves $45 a week for a $600 camera. Use a `while` loop, then print the number of weeks and the money left over.",
   "starter": "",
   "expected": "14 30",
   "hint": "Loop while savings are less than the price."
  },
  "unitId": "unit-2",
  "unitTitle": "Unit 2: Decisions and Loops"
 },
 {
  "id": "nested-loops-break-and-continue",
  "num": "2.5",
  "title": "Nested Loops, break and continue",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Some repetition has layers: weeks contain days, and seasons contain episodes. A loop placed inside another loop is called a nested loop.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Some repetition has layers: weeks contain days, and seasons contain episodes. A loop placed inside another loop is called a **nested loop**."
     }
    ]
   },
   {
    "heading": "Two levels",
    "blocks": [
     {
      "code": "for season in range(1, 3):\n    for episode in range(1, 3):\n        print(f\"S{season}E{episode}\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "S1E1\nS1E2\nS2E1\nS2E2"
     },
     {
      "p": "The inner loop finishes completely during each iteration of the outer loop."
     }
    ]
   },
   {
    "heading": "Changing the flow",
    "blocks": [
     {
      "p": "`continue` skips the rest of the current iteration. `break` ends the loop entirely."
     },
     {
      "code": "for number in range(1, 10):\n    if number == 3:\n        continue\n    if number == 5:\n        break\n    print(number)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "1\n2\n4"
     },
     {
      "p": "The number 3 is skipped. At 5, the loop stops, so later numbers never appear."
     },
     {
      "p": "Inside nested loops, `break` leaves only the loop that directly contains it. The outer loop continues. Any counter that describes one week, such as its miles, must be reset inside the outer loop and before the inner loop begins."
     }
    ]
   },
   {
    "heading": "When a loop finishes normally",
    "blocks": [
     {
      "p": "`break` is often used for searching: examine items one at a time and stop as soon as the answer is found."
     },
     {
      "code": "for number in range(20, 40):\n    if number % 7 == 0:\n        print(f\"First multiple of 7: {number}\")\n        break"
     },
     {
      "p": "Output:"
     },
     {
      "output": "First multiple of 7: 21"
     },
     {
      "p": "Without `break`, the loop would also report 28 and 35. Nested loops multiply work: an outer loop of 100 iterations with an inner loop of 100 runs the inner body 10,000 times. That is perfectly reasonable here, but it becomes important with large data, which Unit 9 examines. If nested code is hard to follow, moving the inner loop into a function, the subject of Unit 3, usually helps."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "In week `w`, each run is `w` miles, with up to six runs and no more than 15 miles a week. Use nested loops to print the miles for weeks 1 to 4.",
   "starter": "",
   "expected": "Week 1: 6\nWeek 2: 12\nWeek 3: 15\nWeek 4: 12",
   "hint": "`break` before a run would pass the limit."
  },
  "unitId": "unit-2",
  "unitTitle": "Unit 2: Decisions and Loops"
 },
 {
  "id": "defining-and-calling-functions",
  "num": "3.1",
  "title": "Defining and Calling Functions",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "So far, your instructions have run where you wrote them. When you need the same steps at different points in a program, you can use a function: a named block of",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "So far, your instructions have run where you wrote them. When you need the same steps at different points in a program, you can use a **function**: a named block of code that performs a task."
     }
    ]
   },
   {
    "heading": "Why functions are useful",
    "blocks": [
     {
      "code": "print(\"Squats\")\nprint(\"Rest for 30 seconds.\")\nprint(\"Push-ups\")\nprint(\"Rest for 30 seconds.\")"
     },
     {
      "p": "The rest instruction appears twice. To change it, you would have to edit every copy."
     }
    ]
   },
   {
    "heading": "Defining and calling",
    "blocks": [
     {
      "code": "def show_rest():\n    print(\"Rest for 30 seconds.\")\n\nprint(\"Squats\")\nshow_rest()\nprint(\"Push-ups\")\nshow_rest()"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Squats\nRest for 30 seconds.\nPush-ups\nRest for 30 seconds."
     },
     {
      "list": [
       "`def` begins a function **definition**.",
       "`show_rest` is the name.",
       "`()` can hold information for the function.",
       "The indented lines are the **body**."
      ]
     },
     {
      "p": "Defining a function does not run it. Writing `show_rest()` **calls** it. Python jumps into the body, runs it, then returns to the line after the call."
     }
    ]
   },
   {
    "heading": "Common mistakes",
    "blocks": [
     {
      "p": "`show_rest` without parentheses only refers to the function, so nothing happens. A call placed above the definition raises a `NameError`, because Python has not created the function yet."
     },
     {
      "p": "You have already called **built-in** functions such as `print()` and `range()`. A function you create is **user-defined**."
     }
    ]
   },
   {
    "heading": "Why the name matters",
    "blocks": [
     {
      "p": "A function's name should say what calling it will do. A reader who sees `show_rest()` does not need to open the function to understand the program, while a name such as `thing()` forces them to. Functions also let you test one piece of a program on its own: define it, call it once and check the output before writing anything else. When you later improve the message, every call benefits from the change. This principle, writing each piece of knowledge in one place, is known as **DRY**, or \"Don't Repeat Yourself\". It applies to rules and values as much as to repeated lines of code."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `show_header()`, which prints `Iron Gym` between two lines of 10 dashes, and call it once.",
   "starter": "",
   "expected": "----------\nIron Gym\n----------",
   "hint": "`\"-\" * 10` creates the line."
  },
  "unitId": "unit-3",
  "unitTitle": "Unit 3: Functions"
 },
 {
  "id": "parameters-and-arguments",
  "num": "3.2",
  "title": "Parameters and Arguments",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A function becomes far more useful when it can work with different information each time.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A function becomes far more useful when it can work with different information each time."
     }
    ]
   },
   {
    "heading": "Giving a function values",
    "blocks": [
     {
      "code": "def greet(name, city):\n    print(f\"Hi {name}, how is {city}?\")\n\ngreet(\"Ashley\", \"Boston\")\ngreet(\"Ryan\", \"Seattle\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Hi Ashley, how is Boston?\nHi Ryan, how is Seattle?"
     },
     {
      "p": "`name` and `city` are **parameters**, the names listed in the definition. `\"Ashley\"` and `\"Boston\"` are **arguments**, the values supplied in a call. During each call, the parameters refer to that call's arguments."
     }
    ]
   },
   {
    "heading": "Position and keywords",
    "blocks": [
     {
      "p": "By default, Python matches arguments by position. `greet(\"Boston\", \"Ashley\")` runs without an error but produces a confused sentence."
     },
     {
      "p": "You can name the parameters in the call:"
     },
     {
      "code": "greet(city=\"Boston\", name=\"Ashley\")"
     },
     {
      "p": "These are **keyword arguments**, and their order does not matter. They also help when a call would otherwise be a row of unexplained values."
     },
     {
      "p": "Calling `greet(\"Ashley\")` raises a `TypeError`, because `city` received nothing. Pass a function what it needs as arguments instead of having it depend on variables elsewhere. The call then shows exactly what the function works with."
     }
    ]
   },
   {
    "heading": "Using parameters in logic",
    "blocks": [
     {
      "p": "Parameters behave like ordinary variables inside the function, so they can control conditions and loops."
     },
     {
      "code": "def cheer(team, times):\n    for _ in range(times):\n        print(f\"Go {team}!\")\n\ncheer(\"Eagles\", 2)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Go Eagles!\nGo Eagles!"
     },
     {
      "p": "One definition now handles any team and any number of repetitions. When choosing parameters, ask what changes from one use to the next. Those things become parameters, and everything that stays the same remains in the body. Positional arguments must be written before keyword arguments in a call, so `cheer(\"Eagles\", times=2)` is valid and `cheer(team=\"Eagles\", 2)` is not."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `send_postcard(friend, place)` and call it using keyword arguments for Ashley in Boston.",
   "starter": "",
   "expected": "Dear Ashley, greetings from Boston!",
   "hint": "Name both parameters in the call."
  },
  "unitId": "unit-3",
  "unitTitle": "Unit 3: Functions"
 },
 {
  "id": "return-values",
  "num": "3.3",
  "title": "Return Values",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "`print()` shows information to a person. `return` gives a value back to the program, where it can be stored or used in another calculation.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "`print()` shows information to a person. `return` gives a value back to the program, where it can be stored or used in another calculation."
     }
    ]
   },
   {
    "heading": "Returning a result",
    "blocks": [
     {
      "code": "def double(number):\n    return number * 2\n\ntotal = double(4) + 1\nprint(total)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "9"
     },
     {
      "p": "The call `double(4)` is replaced by the returned value, `8`, so the line becomes `total = 8 + 1`."
     },
     {
      "p": "A function without a `return` statement gives back `None`, Python's value for \"nothing\". If an error mentions `NoneType`, look for a function that prints where it should return."
     }
    ]
   },
   {
    "heading": "Default values",
    "blocks": [
     {
      "p": "A parameter can have a **default value**, used when no argument is supplied."
     },
     {
      "code": "def total_with_tip(amount, percent=20):\n    return amount + amount * percent / 100\n\nprint(total_with_tip(50))\nprint(total_with_tip(50, 10))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "60.0\n55.0"
     },
     {
      "p": "The first call uses 20 percent. The second replaces it with 10. Parameters with defaults must come after those without."
     },
     {
      "p": "Division with `/` always produces a `float`, which explains the `.0` in the output."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `miles_to_km(miles)` that returns the distance using 1.609, then print the result for 10 miles to two decimals.",
   "starter": "",
   "expected": "16.09",
   "hint": "Return inside the function and print outside it."
  },
  "unitId": "unit-3",
  "unitTitle": "Unit 3: Functions"
 },
 {
  "id": "scope",
  "num": "3.4",
  "title": "Scope",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A variable created inside a function exists only while that function runs. The region of a program where a name can be used is called its scope.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A variable created inside a function exists only while that function runs. The region of a program where a name can be used is called its **scope**."
     }
    ]
   },
   {
    "heading": "Local and global names",
    "blocks": [
     {
      "code": "store = \"Target\"\n\ndef show_visit():\n    item = \"socks\"\n    print(f\"{item} from {store}\")\n\nshow_visit()"
     },
     {
      "p": "Output:"
     },
     {
      "output": "socks from Target"
     },
     {
      "p": "`item` is **local**: it belongs to `show_visit`. `store` is **global**: it is created outside any function and can be read inside one. Using `item` after the function ends raises a `NameError`."
     }
    ]
   },
   {
    "heading": "Changing a value",
    "blocks": [
     {
      "p": "Assigning to a name inside a function makes that name local throughout the function. This code fails:"
     },
     {
      "code": "count = 0\n\ndef add_one():\n    count = count + 1\n\nadd_one()"
     },
     {
      "p": "Python tries to read the local `count` before it has a value and raises `UnboundLocalError`."
     },
     {
      "p": "Pass the value in and return the new one:"
     },
     {
      "code": "def add_one(count):\n    return count + 1\n\ncount = 0\ncount = add_one(count)\nprint(count)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "1"
     },
     {
      "p": "Python has a `global` keyword, but functions that change outside variables are harder to follow and test. The call above shows clearly what changes."
     }
    ]
   },
   {
    "heading": "Why local names help",
    "blocks": [
     {
      "p": "Because local names are private to their function, two functions can both use `total` without interfering."
     },
     {
      "code": "def lunch_cost():\n    total = 12\n    return total\n\ndef dinner_cost():\n    total = 25\n    return total\n\nprint(lunch_cost() + dinner_cost())"
     },
     {
      "p": "Output:"
     },
     {
      "output": "37"
     },
     {
      "p": "Each call receives a fresh set of local variables, which are discarded when it ends. This means you can understand a function by reading only its parameters and body. That property disappears when functions depend on global values that change. Fixed constants such as `TAX_RATE` are a reasonable exception, because reading them causes no surprises."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `add_points(score, points)`, start `score` at 0, add 10 three times and print it.",
   "starter": "",
   "expected": "30",
   "hint": "Store each returned value back in `score`."
  },
  "unitId": "unit-3",
  "unitTitle": "Unit 3: Functions"
 },
 {
  "id": "splitting-a-problem-into-functions",
  "num": "3.5",
  "title": "Splitting a Problem into Functions",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A large problem becomes manageable when you divide it into small ones. Each function should handle one job.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A large problem becomes manageable when you divide it into small ones. Each function should handle one job."
     }
    ]
   },
   {
    "heading": "Functions calling functions",
    "blocks": [
     {
      "code": "def to_minutes(hours):\n    return hours * 60\n\ndef to_seconds(hours):\n    return to_minutes(hours) * 60\n\nprint(to_seconds(2))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "7200"
     },
     {
      "p": "`to_seconds` calls `to_minutes`, receives its result and continues. Once `to_minutes` works, you can rely on it without thinking about its details."
     }
    ]
   },
   {
    "heading": "Planning the split",
    "blocks": [
     {
      "p": "Suppose friends are sharing a restaurant bill. There are separate questions: What did the food cost? What is the total with a tip? What does each person pay? Each can be a function."
     },
     {
      "p": "A useful test is to describe a function in one sentence. If the sentence needs \"and\" several times, the function is probably doing too much."
     },
     {
      "p": "Keep calculating functions quiet: they should return values and leave printing to one place. A calculation that prints is awkward to reuse."
     },
     {
      "p": "Write the smallest function first, test it with numbers you can check by hand, then move on. When something goes wrong later, you will know which parts already work."
     }
    ]
   },
   {
    "heading": "Following a chain of calls",
    "blocks": [
     {
      "code": "def line_total(price, quantity):\n    return price * quantity\n\ndef order_total(burgers):\n    return line_total(9, burgers) + 3\n\nprint(order_total(2))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "21"
     },
     {
      "p": "Python begins `order_total`, pauses it to run `line_total`, receives 18 and then adds a $3 delivery fee. When reading such code, follow each call inward and bring its result back out. If an error occurs, the report lists this chain of calls, with the line that failed at the bottom. Small functions make that report more useful, since each name narrows down where the problem lies."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Using `subtotal`, `with_tip` and `per_person` functions, print each friend's share of 4 burgers at $9 and 2 fries at $4, with an 18% tip, split four ways.",
   "starter": "",
   "expected": "12.98",
   "hint": "Feed each result into the next and format with `.2f`."
  },
  "unitId": "unit-3",
  "unitTitle": "Unit 3: Functions"
 },
 {
  "id": "returning-early",
  "num": "3.6",
  "title": "Returning Early",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Real rules have special cases: children and seniors often pay less. A function can handle each case with its own `return`.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Real rules have special cases: children and seniors often pay less. A function can handle each case with its own `return`."
     }
    ]
   },
   {
    "heading": "More than one exit",
    "blocks": [
     {
      "p": "As soon as Python reaches `return`, it leaves the function. Nothing after it in that call runs."
     },
     {
      "code": "def shipping_cost(total):\n    if total >= 50:\n        return 0\n    return 6\n\nprint(shipping_cost(72))\nprint(shipping_cost(20))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "0\n6"
     },
     {
      "p": "No `else` is needed. The second `return` is reached only when the first was not."
     }
    ]
   },
   {
    "heading": "Guard clauses",
    "blocks": [
     {
      "p": "A check placed at the top of a function to deal with an unusual case is called a **guard clause**. It keeps the normal path free of deep indentation."
     },
     {
      "code": "def split_bill(total, people):\n    if people < 1:\n        return None\n    return total / people\n\nprint(split_bill(60, 4))\nprint(split_bill(60, 0))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "15.0\nNone"
     },
     {
      "p": "The guard prevents a division by zero. Here `None` signals that there is no sensible answer. The caller must check for it before using the result in a calculation. Unit 5 introduces exceptions, another way to report a problem."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `ticket_price(age)`: $8 under 12, $10 from 65 and $14 otherwise. Print the prices for ages 9, 30 and 70.",
   "starter": "",
   "expected": "8\n14\n10",
   "hint": "Return early for the special cases."
  },
  "unitId": "unit-3",
  "unitTitle": "Unit 3: Functions"
 },
 {
  "id": "loops-inside-functions",
  "num": "3.7",
  "title": "Loops Inside Functions",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A function can contain a loop. This lets you name a whole process, such as adding up a series of numbers, and reuse it for any size of input.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A function can contain a loop. This lets you name a whole process, such as adding up a series of numbers, and reuse it for any size of input."
     }
    ]
   },
   {
    "heading": "Accumulating a result",
    "blocks": [
     {
      "code": "def total_pages(days):\n    total = 0\n    for day in range(1, days + 1):\n        total += day * 5\n    return total\n\nprint(total_pages(3))\nprint(total_pages(7))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "30\n140"
     },
     {
      "p": "`total` is created inside the function, so each call starts from zero. The `return` is placed **after** the loop, at the same indentation as `for`."
     }
    ]
   },
   {
    "heading": "Where the return goes",
    "blocks": [
     {
      "p": "If `return total` were indented inside the loop, the function would leave during the first iteration and give back 5. No error would appear."
     },
     {
      "p": "Sometimes leaving inside a loop is intentional, as when searching:"
     },
     {
      "code": "def first_multiple(number, start):\n    for value in range(start, start + number):\n        if value % number == 0:\n            return value\n\nprint(first_multiple(7, 20))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "21"
     },
     {
      "p": "Here the answer is known as soon as one match appears, so there is no reason to continue."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `count_even(limit)`, which returns how many even numbers lie from 1 to `limit`, and print `count_even(10)`.",
   "starter": "",
   "expected": "5",
   "hint": "An even number gives 0 for `number % 2`."
  },
  "unitId": "unit-3",
  "unitTitle": "Unit 3: Functions"
 },
 {
  "id": "lists",
  "num": "4.1",
  "title": "Lists",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "One variable has held one value so far. A list stores several values in order under a single name.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "One variable has held one value so far. A **list** stores several values in order under a single name."
     }
    ]
   },
   {
    "heading": "Creating and reading",
    "blocks": [
     {
      "code": "songs = [\"Yellow\", \"Africa\", \"Dreams\"]\n\nprint(songs[0])\nprint(songs[-1])\nprint(len(songs))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Yellow\nDreams\n3"
     },
     {
      "p": "The number in square brackets is an **index**, or position. Indexes start at 0. Negative indexes count from the end. An index that does not exist raises an `IndexError`."
     }
    ]
   },
   {
    "heading": "Changing a list",
    "blocks": [
     {
      "code": "songs = [\"Yellow\", \"Africa\"]\nsongs.append(\"Dreams\")\nsongs[0] = \"Clocks\"\nsongs.remove(\"Africa\")\nprint(songs)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "['Clocks', 'Dreams']"
     },
     {
      "p": "`append` adds to the end, assignment replaces an item and `remove` deletes the first matching value."
     }
    ]
   },
   {
    "heading": "Looping",
    "blocks": [
     {
      "code": "for number, song in enumerate([\"Clocks\", \"Dreams\"], start=1):\n    print(number, song)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "1 Clocks\n2 Dreams"
     },
     {
      "p": "A `for` loop visits each item. `enumerate` also supplies a number for it. `start=1` affects that number only, not the list's indexes."
     }
    ]
   },
   {
    "heading": "Building a list in a loop",
    "blocks": [
     {
      "p": "Lists often start empty and grow as the program runs."
     },
     {
      "code": "squares = []\nfor number in range(1, 5):\n    squares.append(number * number)\n\nprint(squares)\nprint(sum(squares))\nprint(9 in squares)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "[1, 4, 9, 16]\n30\nTrue"
     },
     {
      "p": "`sum` adds numeric items, and `max` and `min` find the largest and smallest. `in` answers whether a value is present. Avoid adding or removing items from a list while looping over that same list, because positions shift and items get skipped. Build a new list, or loop over a copy."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Start with `[\"Yellow\", \"Africa\", \"Dreams\"]`. Add `Clocks`, replace the first song with `Fix You`, remove `Africa` and print the list.",
   "starter": "",
   "expected": "['Fix You', 'Dreams', 'Clocks']",
   "hint": "Use `append`, an index and `remove`."
  },
  "unitId": "unit-4",
  "unitTitle": "Unit 4: Lists and Friends"
 },
 {
  "id": "slicing-and-list-methods",
  "num": "4.2",
  "title": "Slicing and List Methods",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Often you need part of a list. A slice copies a section of it into a new list.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Often you need part of a list. A **slice** copies a section of it into a new list."
     }
    ]
   },
   {
    "heading": "Taking sections",
    "blocks": [
     {
      "code": "days = [\"Mon\", \"Tue\", \"Wed\", \"Thu\"]\n\nprint(days[1:3])\nprint(days[:2])\nprint(days[::-1])"
     },
     {
      "p": "Output:"
     },
     {
      "output": "['Tue', 'Wed']\n['Mon', 'Tue']\n['Thu', 'Wed', 'Tue', 'Mon']"
     },
     {
      "p": "The pattern is `[start:stop:step]`. The stop position is excluded, as with `range`. An omitted start or stop means the beginning or end. A step of -1 moves backward."
     }
    ]
   },
   {
    "heading": "Useful methods",
    "blocks": [
     {
      "code": "scores = [70, 95, 82]\nscores.insert(0, 60)\nlast = scores.pop()\nscores.sort()\nprint(scores, last)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "[60, 70, 95] 82"
     },
     {
      "p": "`insert` places a value at an index. `pop` removes the last item and returns it. `sort` reorders the list itself."
     }
    ]
   },
   {
    "heading": "Copies and shared lists",
    "blocks": [
     {
      "code": "first = [\"keys\", \"wallet\"]\nsecond = first\nsecond.append(\"phone\")\nprint(first)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "['keys', 'wallet', 'phone']"
     },
     {
      "p": "`second = first` does not copy the list. Both names refer to the same one. Use `first.copy()` for a separate list. Similarly, `sorted(scores)` returns a new list, while `scores.sort()` returns `None`."
     }
    ]
   },
   {
    "heading": "Joining and rearranging",
    "blocks": [
     {
      "p": "The `+` operator combines two lists into a new one. With slicing, this lets you reorder items without a loop."
     },
     {
      "code": "line = [\"Ava\", \"Ben\", \"Cole\", \"Dana\"]\nrotated = line[1:] + line[:1]\nprint(rotated)\nprint(line)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "['Ben', 'Cole', 'Dana', 'Ava']\n['Ava', 'Ben', 'Cole', 'Dana']"
     },
     {
      "p": "The first person moves to the back, while the original remains unchanged. A slice that runs past the end does not raise an error. It returns whatever exists, which may be an empty list. A single index past the end does raise `IndexError`."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `top_three(scores)` that returns the three highest scores, highest first, without changing the list. Print the result and the original for `[70, 95, 82, 60]`.",
   "starter": "",
   "expected": "[95, 82, 70]\n[70, 95, 82, 60]",
   "hint": "Use `sorted()` and two slices."
  },
  "unitId": "unit-4",
  "unitTitle": "Unit 4: Lists and Friends"
 },
 {
  "id": "tuples-and-unpacking",
  "num": "4.3",
  "title": "Tuples and Unpacking",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Some values belong together, such as a city and the number of nights you will stay there. A tuple is an ordered group that cannot be changed.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Some values belong together, such as a city and the number of nights you will stay there. A **tuple** is an ordered group that cannot be changed."
     }
    ]
   },
   {
    "heading": "Creating a tuple",
    "blocks": [
     {
      "code": "trip = (\"Chicago\", 3)\n\nprint(trip[0])\nprint(trip[1])"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Chicago\n3"
     },
     {
      "p": "Tuples are written with parentheses and indexed like lists. Trying to assign `trip[1] = 5` raises a `TypeError`. Use a tuple when the group should stay as it is."
     }
    ]
   },
   {
    "heading": "Unpacking",
    "blocks": [
     {
      "p": "**Unpacking** assigns each value in a tuple to its own name."
     },
     {
      "code": "trips = [(\"Chicago\", 3), (\"Miami\", 5)]\n\nfor city, nights in trips:\n    print(f\"{city}: {nights} nights\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Chicago: 3 nights\nMiami: 5 nights"
     },
     {
      "p": "Names such as `city` and `nights` are clearer than `trip[0]` and `trip[1]`. The number of names must match the number of values."
     },
     {
      "p": "Unpacking also swaps two variables without a temporary one:"
     },
     {
      "code": "a, b = 1, 2\na, b = b, a\nprint(a, b)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "2 1"
     },
     {
      "p": "A function can return several values this way: `return lowest, highest`."
     }
    ]
   },
   {
    "heading": "Returning several values",
    "blocks": [
     {
      "code": "def price_range(low_guess, high_guess):\n    if low_guess < high_guess:\n        return low_guess, high_guess\n    return high_guess, low_guess\n\nlow, high = price_range(90, 40)\nprint(low, high)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "40 90"
     },
     {
      "p": "The function returns one tuple, and unpacking gives its parts names. A tuple with a single item needs a trailing comma, as in `(\"Boston\",)`, because parentheses alone only group an expression. Since tuples cannot change, they can also serve as dictionary keys, provided their contents cannot change either."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Given `[(\"Chicago\", 600), (\"Miami\", 900), (\"Denver\", 400)]`, unpack each tuple in a loop and print the most expensive city.",
   "starter": "",
   "expected": "Miami",
   "hint": "Remember the highest cost and its city."
  },
  "unitId": "unit-4",
  "unitTitle": "Unit 4: Lists and Friends"
 },
 {
  "id": "dictionaries",
  "num": "4.4",
  "title": "Dictionaries",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A list finds values by position. Often you would rather find them by name. A dictionary connects each key to a value.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A list finds values by position. Often you would rather find them by name. A **dictionary** connects each **key** to a **value**."
     }
    ]
   },
   {
    "heading": "Using keys",
    "blocks": [
     {
      "code": "prices = {\"latte\": 5, \"muffin\": 3}\n\nprint(prices[\"latte\"])\nprices[\"bagel\"] = 2\nprices[\"muffin\"] = 4\nprint(prices)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "5\n{'latte': 5, 'muffin': 4, 'bagel': 2}"
     },
     {
      "p": "Keys are unique. Assigning to a new key adds a pair, and assigning to an existing key replaces its value."
     }
    ]
   },
   {
    "heading": "Missing keys and looping",
    "blocks": [
     {
      "p": "Reading a missing key raises a `KeyError`. The `get` method returns a fallback instead."
     },
     {
      "code": "prices = {\"latte\": 5}\nprint(prices.get(\"tea\", 0))\n\nfor item, price in prices.items():\n    print(item, price)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "0\nlatte 5"
     },
     {
      "p": "`items()` supplies each key with its value."
     }
    ]
   },
   {
    "heading": "Counting",
    "blocks": [
     {
      "code": "counts = {}\nfor drink in [\"latte\", \"mocha\", \"latte\"]:\n    counts[drink] = counts.get(drink, 0) + 1\nprint(counts)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "{'latte': 2, 'mocha': 1}"
     },
     {
      "p": "The first time a drink appears, `get` supplies 0. After that, it supplies the current count."
     }
    ]
   },
   {
    "heading": "Storing richer information",
    "blocks": [
     {
      "p": "A dictionary value can be any type, including a list or another dictionary."
     },
     {
      "code": "students = {\n    \"Maya\": {\"grade\": \"A\", \"scores\": [92, 95]},\n}\n\nstudents[\"Maya\"][\"scores\"].append(98)\nprint(students[\"Maya\"][\"scores\"])"
     },
     {
      "p": "Output:"
     },
     {
      "output": "[92, 95, 98]"
     },
     {
      "p": "Read the brackets from left to right: first find Maya, then her scores. `key in students` checks whether a key exists, and `del students[\"Maya\"]` removes a pair. Choose dictionary keys that uniquely identify each record. Two people with the same name would overwrite each other."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Count the drinks in `[\"latte\", \"mocha\", \"latte\", \"drip\", \"latte\"]` with a dictionary and print it.",
   "starter": "",
   "expected": "{'latte': 3, 'mocha': 1, 'drip': 1}",
   "hint": "Use `counts.get(drink, 0) + 1`."
  },
  "unitId": "unit-4",
  "unitTitle": "Unit 4: Lists and Friends"
 },
 {
  "id": "sets",
  "num": "4.5",
  "title": "Sets",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A set is a collection of unique values. It is useful when you care whether something is present, not where it is or how many times it appears.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A **set** is a collection of unique values. It is useful when you care whether something is present, not where it is or how many times it appears."
     }
    ]
   },
   {
    "heading": "Creating a set",
    "blocks": [
     {
      "code": "visited = {\"Ohio\", \"Texas\", \"Ohio\"}\n\nprint(len(visited))\nprint(\"Texas\" in visited)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "2\nTrue"
     },
     {
      "p": "The repeated value is stored once. Sets have no positions, so `visited[0]` is an error. Write `set()` for an empty set, because `{}` creates an empty dictionary."
     }
    ]
   },
   {
    "heading": "Comparing sets",
    "blocks": [
     {
      "code": "mine = {\"Queen\", \"Adele\"}\nyours = {\"Adele\", \"Drake\"}\n\nprint(mine & yours)\nprint(mine - yours)\nprint(len(mine | yours))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "{'Adele'}\n{'Queen'}\n3"
     },
     {
      "p": "`&` gives values in both sets, `-` gives values only in the first and `|` combines them."
     },
     {
      "p": "The printed order of a set with several values is not guaranteed. Use `sorted()` when order matters. `set(names)` removes duplicates from a list, and membership tests with `in` stay fast even for large sets."
     }
    ]
   },
   {
    "heading": "Changing a set",
    "blocks": [
     {
      "code": "guests = {\"Maya\"}\nguests.add(\"Luke\")\nguests.add(\"Maya\")\nguests.discard(\"Sam\")\nprint(sorted(guests))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "['Luke', 'Maya']"
     },
     {
      "p": "`add` inserts a value and does nothing if it is already present. `discard` removes a value and ignores a missing one, whereas `remove` raises `KeyError`. When choosing a collection, ask what you need. Use a list for order and repeats, a tuple for a fixed group, a dictionary for lookup by key and a set for uniqueness and comparison."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "For `{\"Queen\", \"Adele\", \"Drake\"}` and `{\"Adele\", \"Drake\", \"Lorde\", \"Muse\"}`, print the match percentage: shared artists divided by all artists.",
   "starter": "",
   "expected": "40",
   "hint": "Use `&`, `|`, `len()` and `round()`."
  },
  "unitId": "unit-4",
  "unitTitle": "Unit 4: Lists and Friends"
 },
 {
  "id": "searching-filtering-and-totaling",
  "num": "4.6",
  "title": "Searching, Filtering and Totaling",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Most work with lists follows a few patterns. You visit each item and then decide whether to keep it, count it or add it up.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Most work with lists follows a few patterns. You visit each item and then decide whether to keep it, count it or add it up."
     }
    ]
   },
   {
    "heading": "Filtering",
    "blocks": [
     {
      "p": "To keep only some items, start with an empty list and append the ones that pass a test."
     },
     {
      "code": "prices = [12, 45, 8, 30]\naffordable = []\n\nfor price in prices:\n    if price <= 20:\n        affordable.append(price)\n\nprint(affordable)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "[12, 8]"
     },
     {
      "p": "The original list is unchanged."
     }
    ]
   },
   {
    "heading": "Finding the largest",
    "blocks": [
     {
      "p": "To find an extreme value, keep the best one seen so far."
     },
     {
      "code": "scores = [72, 91, 64]\nbest = scores[0]\n\nfor score in scores:\n    if score > best:\n        best = score\n\nprint(best)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "91"
     },
     {
      "p": "Starting with the first item works even when every number is negative, which starting at 0 would not. The list must contain at least one item."
     },
     {
      "p": "Python provides `max`, `min` and `sum` for the simple cases. Writing the loop yourself matters when the rule is your own, such as the longest title or the first overdue book."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "From `[58, 71, 64, 80, 55]`, build and print a list of temperatures of at least 65.",
   "starter": "",
   "expected": "[71, 80]",
   "hint": "Start with an empty list and append inside an `if`."
  },
  "unitId": "unit-4",
  "unitTitle": "Unit 4: Lists and Friends"
 },
 {
  "id": "lists-inside-lists",
  "num": "4.7",
  "title": "Lists Inside Lists",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Some data has rows and columns: a seating chart, a calendar or a game board. You can represent it with a list whose items are also lists.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Some data has rows and columns: a seating chart, a calendar or a game board. You can represent it with a list whose items are also lists."
     }
    ]
   },
   {
    "heading": "Two indexes",
    "blocks": [
     {
      "code": "chart = [\n    [\"Ava\", \"Ben\"],\n    [\"Cole\", \"Dana\"],\n]\n\nprint(chart[1])\nprint(chart[1][0])"
     },
     {
      "p": "Output:"
     },
     {
      "output": "['Cole', 'Dana']\nCole"
     },
     {
      "p": "The first index selects a row and the second selects an item within that row. Both start at 0."
     }
    ]
   },
   {
    "heading": "Visiting every item",
    "blocks": [
     {
      "code": "chart = [[\"Ava\", \"Ben\"], [\"Cole\", \"Dana\"]]\n\nfor row in chart:\n    for name in row:\n        print(name)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Ava\nBen\nCole\nDana"
     },
     {
      "p": "The outer loop supplies one row at a time, and the inner loop walks through it, using the nested loops from 2.5."
     },
     {
      "p": "Build a grid with a loop that creates a new list for each row. Writing `[[\"O\"] * 3] * 3` repeats one row three times, so changing one seat changes all three rows, the shared-list behavior from 4.2."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "In `[[\"X\", \"O\", \"O\"], [\"O\", \"O\", \"X\"], [\"X\", \"X\", \"O\"]]`, where `O` marks an empty seat, count and print the empty seats.",
   "starter": "",
   "expected": "5",
   "hint": "Loop over the rows, then over the seats."
  },
  "unitId": "unit-4",
  "unitTitle": "Unit 4: Lists and Friends"
 },
 {
  "id": "writing-readable-code",
  "num": "5.1",
  "title": "Writing Readable Code",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Python accepts almost any name. People who read your code, including you a few months from now, need names that explain themselves.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Python accepts almost any name. People who read your code, including you a few months from now, need names that explain themselves."
     }
    ]
   },
   {
    "heading": "Names that communicate",
    "blocks": [
     {
      "code": "x = d * 24\nhours = days * 24"
     },
     {
      "p": "Both lines calculate the same thing, but only the second can be understood on its own."
     },
     {
      "p": "Programmers generally follow these conventions:"
     },
     {
      "list": [
       "Variables describe what they hold: `ticket_price`.",
       "Functions begin with a verb: `send_invite`.",
       "Booleans read like claims: `is_open`.",
       "Words are joined with underscores, known as `snake_case`.",
       "Fixed values use capitals: `TAX_RATE = 0.08`."
      ]
     },
     {
      "p": "Capital letters do not prevent changes. They tell readers that the value should not change."
     }
    ]
   },
   {
    "heading": "Removing magic numbers",
    "blocks": [
     {
      "p": "A **magic number** is an unexplained value in code. Giving it a name records its meaning."
     },
     {
      "code": "TIP_PERCENT = 20\n\ndef calculate_tip(bill):\n    \"\"\"Return the tip for a bill.\"\"\"\n    return bill * TIP_PERCENT / 100"
     },
     {
      "p": "The text in triple quotes is a **docstring**, a short description of what the function does."
     },
     {
      "p": "Improving code without changing its behavior is called **refactoring**. Run the program before and after to confirm the output matches. Comments should explain why something is done, since the code already shows what it does."
     }
    ]
   },
   {
    "heading": "Shape of readable code",
    "blocks": [
     {
      "p": "Layout communicates as much as names do. The Python community follows a style guide called **PEP 8**. Its basic advice is to indent with four spaces, put spaces around `=` and other operators, leave two blank lines between top-level functions and avoid very long lines."
     },
     {
      "p": "Prefer a plain statement to a clever one. If you must read a line three times, split it and name the intermediate result. Consistency matters more than any single rule: when you join an existing project, follow the conventions already there. Tools called formatters and linters can check many of these points automatically, but they cannot tell whether a name is honest. That judgment remains yours."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Rename the function and number below so their purpose is clear, then print the result for 50.",
   "starter": "def f(a):\n    return a + a * 0.08",
   "expected": "54.0",
   "hint": "0.08 is a sales tax rate."
  },
  "unitId": "unit-5",
  "unitTitle": "Unit 5: When Things Break, and Unwritten Rules"
 },
 {
  "id": "handling-exceptions",
  "num": "5.2",
  "title": "Handling Exceptions",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "An error that occurs while a program runs is called an exception. Some exceptions come from situations you can predict, such as a person typing a word where a n",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "An error that occurs while a program runs is called an **exception**. Some exceptions come from situations you can predict, such as a person typing a word where a number belongs."
     }
    ]
   },
   {
    "heading": "try and except",
    "blocks": [
     {
      "code": "text = \"twenty\"\n\ntry:\n    age = int(text)\n    print(age)\nexcept ValueError:\n    print(\"Please enter digits.\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Please enter digits."
     },
     {
      "p": "Python attempts the `try` block. When `int(text)` fails, it skips the rest of that block and runs the matching `except` block. When nothing fails, `except` is skipped."
     },
     {
      "p": "Always name the exception. A bare `except:` also hides mistakes you did not expect, which makes them difficult to find."
     }
    ]
   },
   {
    "heading": "Raising an exception",
    "blocks": [
     {
      "p": "`int(\"-5\")` succeeds, although a negative age makes no sense. You can report this yourself."
     },
     {
      "code": "def parse_age(text):\n    age = int(text)\n    if age < 0:\n        raise ValueError(\"Age cannot be negative.\")\n    return age"
     },
     {
      "p": "`raise` stops the function and sends the problem to the caller, which may handle it with `except`."
     },
     {
      "p": "Use exceptions for problems outside your program's control. A mistake in your own logic should be fixed, not caught."
     }
    ]
   },
   {
    "heading": "else and finally",
    "blocks": [
     {
      "p": "A `try` statement has two more optional parts."
     },
     {
      "code": "try:\n    number = int(\"42\")\nexcept ValueError:\n    print(\"Not a number.\")\nelse:\n    print(number * 2)\nfinally:\n    print(\"Finished.\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "84\nFinished."
     },
     {
      "p": "The `else` block runs only when no exception occurred, which keeps the `try` block limited to the line that might fail. The `finally` block runs in either case and is used for cleanup. You can handle different exceptions with several `except` blocks, each giving a response suited to its cause."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Add up the valid whole numbers in `[\"2\", \"two\", \"\", \"5\"]`, skipping the rest with `try` and `except`.",
   "starter": "",
   "expected": "7",
   "hint": "Catch `ValueError`."
  },
  "unitId": "unit-5",
  "unitTitle": "Unit 5: When Things Break, and Unwritten Rules"
 },
 {
  "id": "reading-and-writing-files",
  "num": "5.3",
  "title": "Reading and Writing Files",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Variables disappear when a program ends. To keep information, write it to a file.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Variables disappear when a program ends. To keep information, write it to a **file**."
     }
    ]
   },
   {
    "heading": "Writing",
    "blocks": [
     {
      "code": "with open(\"journal.txt\", \"w\", encoding=\"utf-8\") as file:\n    file.write(\"Visited the park.\\n\")\n\nwith open(\"journal.txt\", \"a\", encoding=\"utf-8\") as file:\n    file.write(\"Called Mom.\\n\")"
     },
     {
      "p": "The second argument to `open` is the **mode**:"
     },
     {
      "list": [
       "`\"r\"` reads a file.",
       "`\"w\"` writes, erasing any existing contents.",
       "`\"a\"` appends to the end."
      ]
     },
     {
      "p": "Be careful with `\"w\"`: there is no undo. `\\n` starts a new line, and `with` closes the file when its block ends."
     }
    ]
   },
   {
    "heading": "Reading",
    "blocks": [
     {
      "code": "with open(\"journal.txt\", \"w\", encoding=\"utf-8\") as file:\n    file.write(\"Visited the park.\\nCalled Mom.\\n\")\n\nwith open(\"journal.txt\", encoding=\"utf-8\") as file:\n    for line in file:\n        print(line.strip())"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Visited the park.\nCalled Mom."
     },
     {
      "p": "Reading is the default mode. `strip()` removes the line break at the end of each line."
     },
     {
      "p": "Opening a missing file for reading raises `FileNotFoundError`. A new user may not have a file yet, so handle that case with `try` and `except`."
     }
    ]
   },
   {
    "heading": "Structured records",
    "blocks": [
     {
      "p": "Plain text files hold only text. To store several fields on one line, separate them with a character and split them when reading."
     },
     {
      "code": "line = \"coffee|4.50\\n\"\nitem, price = line.strip().split(\"|\")\nprint(item)\nprint(float(price) + 1)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "coffee\n5.5"
     },
     {
      "p": "`split` returns a list of pieces, which can be unpacked into names. The price arrives as a string and must be converted before calculation. A file name without a folder refers to the **current working directory**, the folder from which you run the program. If a file seems to be missing, check where the program was started."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write the lines `Walked the dog` and `Called Mom` to `journal.txt`, then read the file and print them numbered.",
   "starter": "",
   "expected": "1 Walked the dog\n2 Called Mom",
   "hint": "Use `enumerate(file, start=1)` and `strip()`."
  },
  "unitId": "unit-5",
  "unitTitle": "Unit 5: When Things Break, and Unwritten Rules"
 },
 {
  "id": "debugging-step-by-step",
  "num": "5.4",
  "title": "Debugging Step by Step",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Some mistakes produce no error message. The program runs and gives the wrong answer. Debugging is the process of finding where its behavior differs from what yo",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Some mistakes produce no error message. The program runs and gives the wrong answer. **Debugging** is the process of finding where its behavior differs from what you expected."
     }
    ]
   },
   {
    "heading": "A silent bug",
    "blocks": [
     {
      "code": "ratings = [5, 3, 4, 4]\ntotal = 0\n\nfor i in range(1, len(ratings)):\n    total += ratings[i]\n\nprint(total / len(ratings))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "2.75"
     },
     {
      "p": "The average should be 4.0."
     }
    ]
   },
   {
    "heading": "A method",
    "blocks": [
     {
      "list": [
       "Work out the expected result by hand.",
       "Observe the values as the program runs.",
       "Find the first point where they differ."
      ]
     },
     {
      "p": "Add a temporary line inside the loop:"
     },
     {
      "code": "print(f\"i={i}, value={ratings[i]}, total={total}\")"
     },
     {
      "p": "It shows that index 0 is never visited, because the range starts at 1."
     }
    ]
   },
   {
    "heading": "Using a debugger",
    "blocks": [
     {
      "p": "Most editors include a **debugger**. Click beside a line number to set a **breakpoint**, then start debugging. The program pauses there and shows the variables. \"Step over\" runs one line at a time."
     },
     {
      "p": "Change one thing at a time and be able to explain why it should help. Explaining the code aloud, line by line, also exposes incorrect assumptions."
     }
    ]
   },
   {
    "heading": "Reading a traceback from a function",
    "blocks": [
     {
      "p": "When an error occurs inside functions, Python prints a **traceback**: the chain of calls that led to the failure. The last line states the error, and the entry just above it shows the line that raised it. Earlier entries show who called whom."
     },
     {
      "p": "The failing line is not always the guilty one. A function may crash because it received a bad value from its caller, so follow the chain upward until you find where the value first became wrong. Once the bug is fixed, keep the input that exposed it. Running it again confirms the repair, and Unit 8 shows how to turn it into a permanent test."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Fix this code so that it prints the correct average.",
   "starter": "ratings = [5, 3, 4, 4]\ntotal = 0\nfor i in range(1, len(ratings)):\n    total += ratings[i]\nprint(total / len(ratings))",
   "expected": "4.0",
   "hint": "Check which index the loop visits first."
  },
  "unitId": "unit-5",
  "unitTitle": "Unit 5: When Things Break, and Unwritten Rules"
 },
 {
  "id": "unwritten-rules-of-safe-code",
  "num": "5.5",
  "title": "Unwritten Rules of Safe Code",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Some habits are expected of programmers but rarely explained. They prevent surprises for whoever uses your code.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Some habits are expected of programmers but rarely explained. They prevent surprises for whoever uses your code."
     }
    ]
   },
   {
    "heading": "Avoid mutable default values",
    "blocks": [
     {
      "p": "A **mutable** value can be changed after it is created. Lists and dictionaries are mutable."
     },
     {
      "code": "def pack(item, bag=[]):\n    bag.append(item)\n    return bag\n\nprint(pack(\"camera\"))\nprint(pack(\"charger\"))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "['camera']\n['camera', 'charger']"
     },
     {
      "p": "The default list is created once, when the function is defined, and reused by later calls. Use `None` instead:"
     },
     {
      "code": "def pack(item, bag=None):\n    if bag is None:\n        bag = []\n    bag.append(item)\n    return bag"
     },
     {
      "p": "Now each call without a bag receives a new list."
     }
    ]
   },
   {
    "heading": "Handle bad cases early",
    "blocks": [
     {
      "p": "Check invalid input at the top of a function and raise or return immediately. The normal path then stays easy to read."
     }
    ]
   },
   {
    "heading": "Do not surprise the caller",
    "blocks": [
     {
      "p": "If a function receives a list, avoid changing it unless that is clearly its purpose. Also avoid copying the same block in several places: each rule in a program should be written in one place. This principle is called **DRY**, short for \"Don't Repeat Yourself\"."
     }
    ]
   },
   {
    "heading": "Fail loudly, not silently",
    "blocks": [
     {
      "p": "A function that receives nonsense should say so, not return a made-up answer."
     },
     {
      "code": "def average(numbers):\n    if not numbers:\n        raise ValueError(\"No numbers to average.\")\n    return sum(numbers) / len(numbers)\n\nprint(average([4, 5]))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "4.5"
     },
     {
      "p": "Returning 0 for an empty list would look like a genuine result and could pass unnoticed into later calculations. An exception stops the program at the point where the problem is understood. Also keep secrets such as passwords out of your source files, since code is often shared."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `add_guest(name, guests)` that returns a new list, then print the result of adding `Luke` to `[\"Maya\"]` followed by the original.",
   "starter": "",
   "expected": "['Maya', 'Luke']\n['Maya']",
   "hint": "Copy the list before appending."
  },
  "unitId": "unit-5",
  "unitTitle": "Unit 5: When Things Break, and Unwritten Rules"
 },
 {
  "id": "midpoint-project-build-your-own-tool",
  "num": null,
  "title": "Midpoint Project: Build Your Own Tool",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "You now know enough to build a complete command-line program. Choose one option.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "You now know enough to build a complete command-line program. Choose **one** option."
     },
     {
      "p": "| Option | What it does | |---|---| | Calculator | Adds, subtracts, multiplies and divides, and keeps a history | | Morse Code Translator | Converts text to Morse code and back | | Expense Tracker | Records purchases and totals them by category | | To-Do List | Adds, completes and removes tasks | | Flashcard Trainer | Stores questions and answers, then quizzes you |"
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Build your chosen program with a menu that keeps running until the person quits and saves its data to a file.",
   "starter": "",
   "expected": "",
   "hint": "Build the menu first, then one feature at a time. Use functions, a list or dictionary and `try`/`except`."
  },
  "isProject": true,
  "unitId": "midpoint-project-build-your-own-tool",
  "unitTitle": "Midpoint Project: Build Your Own Tool"
 },
 {
  "id": "classes-and-objects",
  "num": "6.1",
  "title": "Classes and Objects",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A program often deals with things that have several pieces of information, such as a camera with a model and a number of photos remaining. A class describes a n",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A program often deals with things that have several pieces of information, such as a camera with a model and a number of photos remaining. A **class** describes a new type of thing. An **object** is one particular thing created from that description."
     }
    ]
   },
   {
    "heading": "Defining a class",
    "blocks": [
     {
      "code": "class Camera:\n    def __init__(self, model):\n        self.model = model\n        self.shots_left = 36\n\nfirst = Camera(\"Canon\")\nsecond = Camera(\"Nikon\")\nfirst.shots_left = 10\n\nprint(first.model, first.shots_left)\nprint(second.model, second.shots_left)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Canon 10\nNikon 36"
     },
     {
      "p": "`__init__` runs automatically when an object is created and sets its starting values. `self` refers to the object being set up. Values stored on `self` are called **attributes**, and you reach them with a dot."
     },
     {
      "p": "Although `__init__` lists `self` and `model`, you pass only the model. Python supplies `self`."
     }
    ]
   },
   {
    "heading": "Why not separate variables?",
    "blocks": [
     {
      "p": "Each object keeps its own attributes, so changing one camera leaves the other alone. A class also guarantees that every camera starts with the same set of information. By convention, class names capitalize each word, as in `FilmCamera`."
     }
    ]
   },
   {
    "heading": "Objects in collections",
    "blocks": [
     {
      "p": "Objects are values, so they can be stored in lists and passed to functions."
     },
     {
      "code": "class Dog:\n    def __init__(self, name, age):\n        self.name = name\n        self.age = age\n\ndogs = [Dog(\"Biscuit\", 3), Dog(\"Scout\", 7)]\nfor dog in dogs:\n    print(dog.name, dog.age)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Biscuit 3\nScout 7"
     },
     {
      "p": "Assigning an object to a second name does not copy it, just as with lists in 4.2. Both names refer to the same object, so a change made through one is visible through the other."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Create a `Book` class with `title` and `current_page`, make two books, set the first to page 50 and print both pages.",
   "starter": "",
   "expected": "50 0",
   "hint": "New books start at page 0."
  },
  "unitId": "unit-6",
  "unitTitle": "Unit 6: Classes"
 },
 {
  "id": "methods",
  "num": "6.2",
  "title": "Methods",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Objects can also perform actions. A function defined inside a class is called a method.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Objects can also perform actions. A function defined inside a class is called a **method**."
     }
    ]
   },
   {
    "heading": "Adding behavior",
    "blocks": [
     {
      "code": "class Camera:\n    def __init__(self, shots_left):\n        self.shots_left = shots_left\n\n    def shoot(self):\n        if self.shots_left == 0:\n            return False\n        self.shots_left -= 1\n        return True\n\ncamera = Camera(1)\nprint(camera.shoot())\nprint(camera.shoot())"
     },
     {
      "p": "Output:"
     },
     {
      "output": "True\nFalse"
     },
     {
      "p": "`camera.shoot()` passes `camera` to the method as `self`, so the method works on that object. You have already used methods, such as `append` on a list."
     },
     {
      "p": "The return value reports whether the action succeeded."
     }
    ]
   },
   {
    "heading": "Protecting the rules",
    "blocks": [
     {
      "p": "The rule that a camera cannot shoot without film is written inside the method. Code that uses the camera does not need to remember it, and the count never becomes negative. If the rule changes, you edit one place."
     },
     {
      "p": "This is a central reason for classes: information and the actions allowed on it stay together. Changing `shots_left` directly from outside is possible, but it bypasses the rule, so prefer the method."
     }
    ]
   },
   {
    "heading": "Methods with parameters",
    "blocks": [
     {
      "p": "Methods accept arguments after `self` and can call other methods on the same object."
     },
     {
      "code": "class Wallet:\n    def __init__(self):\n        self.cash = 0\n\n    def add(self, amount):\n        self.cash += amount\n\n    def add_twice(self, amount):\n        self.add(amount)\n        self.add(amount)\n\nwallet = Wallet()\nwallet.add_twice(20)\nprint(wallet.cash)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "40"
     },
     {
      "p": "Calling `self.add` reuses the existing rule. Forgetting `self.` would make Python search for an ordinary function named `add` and raise `NameError`."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Give a 300-page `Book` a `read(pages)` method that never passes the last page, call `read(250)` and `read(100)` and print the page.",
   "starter": "",
   "expected": "300",
   "hint": "`min()` returns the smaller of two numbers."
  },
  "unitId": "unit-6",
  "unitTitle": "Unit 6: Classes"
 },
 {
  "id": "the-str-method",
  "num": "6.3",
  "title": "The __str__ Method",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Printing an object normally shows its class and a memory address, which tells a reader very little. You can choose what appears.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Printing an object normally shows its class and a memory address, which tells a reader very little. You can choose what appears."
     }
    ]
   },
   {
    "heading": "Describing an object",
    "blocks": [
     {
      "code": "class Camera:\n    def __init__(self, model, shots_left):\n        self.model = model\n        self.shots_left = shots_left\n\n    def __str__(self):\n        return f\"{self.model} ({self.shots_left} shots left)\"\n\nprint(Camera(\"Canon\", 12))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Canon (12 shots left)"
     },
     {
      "p": "`print()` and f-strings call `__str__` and use the string it **returns**. You do not call it yourself. Names with double underscores on both sides, such as `__init__` and `__str__`, have special meanings to Python."
     }
    ]
   },
   {
    "heading": "Writing a good description",
    "blocks": [
     {
      "p": "Include what a person needs to recognize the object, and handle wording details. A conditional can choose between \"1 shot\" and \"2 shots\"."
     },
     {
      "p": "`__str__` should only build and return text. It should not change the object or print anything itself."
     },
     {
      "p": "Printing an entire list of objects uses a different method, `__repr__`, which is intended for programmers. To see your friendly text, loop over the list and print each object."
     }
    ]
   },
   {
    "heading": "Representing lists of objects",
    "blocks": [
     {
      "p": "You can define `__repr__` to control how objects appear inside containers."
     },
     {
      "code": "class Tag:\n    def __init__(self, label):\n        self.label = label\n\n    def __repr__(self):\n        return f\"Tag({self.label!r})\"\n\nprint([Tag(\"sale\"), Tag(\"new\")])"
     },
     {
      "p": "Output:"
     },
     {
      "output": "[Tag('sale'), Tag('new')]"
     },
     {
      "p": "`!r` inserts the programmer-facing form of a value, which keeps the quotes around strings. By convention, `__repr__` is precise enough for debugging, while `__str__` is written for the person using the program. If only `__repr__` is defined, `print` uses it too."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Add `__str__` to `Book` and print `Emma` by `Jane Austen` at page 100 of 400.",
   "starter": "",
   "expected": "Emma by Jane Austen (25% read)",
   "hint": "Format the percentage with `:.0f`."
  },
  "unitId": "unit-6",
  "unitTitle": "Unit 6: Classes"
 },
 {
  "id": "inheritance",
  "num": "6.4",
  "title": "Inheritance",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Some types are specialized versions of others. Inheritance lets a new class receive the attributes and methods of an existing class.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Some types are specialized versions of others. **Inheritance** lets a new class receive the attributes and methods of an existing class."
     }
    ]
   },
   {
    "heading": "A child class",
    "blocks": [
     {
      "code": "class Account:\n    def __init__(self, owner):\n        self.owner = owner\n        self.balance = 0\n\n    def deposit(self, amount):\n        self.balance += amount\n\nclass SavingsAccount(Account):\n    def add_interest(self):\n        self.balance += self.balance * 0.05\n\nsavings = SavingsAccount(\"Olivia\")\nsavings.deposit(200)\nsavings.add_interest()\nprint(savings.balance)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "210.0"
     },
     {
      "p": "`SavingsAccount(Account)` creates a **child class** of `Account`. It can deposit without defining that method again."
     }
    ]
   },
   {
    "heading": "Overriding and super",
    "blocks": [
     {
      "p": "A child may redefine a parent's method, which is called **overriding**. `super()` calls the parent's version, so you can extend it:"
     },
     {
      "code": "class BonusAccount(Account):\n    def deposit(self, amount):\n        super().deposit(amount)\n        self.balance += 1"
     },
     {
      "p": "Use inheritance when the child truly **is a** kind of the parent. A savings account is an account. A wallet is not a kind of bill, so it should not inherit from one."
     }
    ]
   },
   {
    "heading": "One call, different behavior",
    "blocks": [
     {
      "code": "class Animal:\n    def speak(self):\n        return \"...\"\n\nclass Dog(Animal):\n    def speak(self):\n        return \"Woof\"\n\nclass Cat(Animal):\n    def speak(self):\n        return \"Meow\"\n\nfor animal in [Dog(), Cat()]:\n    print(animal.speak())"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Woof\nMeow"
     },
     {
      "p": "The loop does not ask what kind of animal it has. Each object supplies its own version of `speak`. This is called **polymorphism**, and it lets you add a new kind of animal without editing the loop. Keep inheritance shallow, since long chains make it hard to find where a method comes from."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Create `AudioBook(Book)` with a `narrator` and print one for `Emma`, narrated by `Sam Reed`.",
   "starter": "",
   "expected": "Emma, narrated by Sam Reed",
   "hint": "Override `__str__` and set the title with `super()`."
  },
  "unitId": "unit-6",
  "unitTitle": "Unit 6: Classes"
 },
 {
  "id": "composition-and-dataclasses",
  "num": "6.5",
  "title": "Composition and Dataclasses",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Often one object has other objects: an album has songs. Building a class from other objects is called composition.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Often one object **has** other objects: an album has songs. Building a class from other objects is called **composition**."
     }
    ]
   },
   {
    "heading": "Dataclasses",
    "blocks": [
     {
      "p": "Classes that mainly store data require repetitive setup. A **dataclass** generates it for you."
     },
     {
      "code": "from dataclasses import dataclass, field\n\n@dataclass\nclass Song:\n    title: str\n    seconds: int\n\n@dataclass\nclass Album:\n    name: str\n    songs: list = field(default_factory=list)\n\n    def total_seconds(self):\n        total = 0\n        for song in self.songs:\n            total += song.seconds\n        return total\n\nalbum = Album(\"Road Trip\")\nalbum.songs.append(Song(\"Sunrise\", 200))\nalbum.songs.append(Song(\"Highway\", 180))\nprint(album.total_seconds())"
     },
     {
      "p": "Output:"
     },
     {
      "output": "380"
     },
     {
      "p": "The first line imports two tools. `@dataclass` adds an `__init__` method and a readable display to the class. `title: str` is a **type hint** that states the expected type. Python does not enforce it."
     },
     {
      "p": "`field(default_factory=list)` gives each album its own new list, avoiding the shared default from 5.5."
     },
     {
      "p": "The total is calculated when needed, so it cannot disagree with the songs."
     }
    ]
   },
   {
    "heading": "Choosing between the two",
    "blocks": [
     {
      "p": "Composition and inheritance both reuse code, but they express different relationships. An album has songs, so `Album` stores `Song` objects. A live album is an album, so it could inherit from `Album`. When in doubt, prefer composition. The contained object can be replaced or tested on its own, and the outer class exposes only what it chooses to."
     },
     {
      "p": "Dataclasses also compare by value: two `Song` objects with the same title and length are equal under `==`, whereas ordinary objects are equal only when they are the very same object, unless you define otherwise."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Create a `Library` that stores `Book` objects, add `Emma` (finished) and `Dracula` (unfinished) and print the unfinished titles.",
   "starter": "",
   "expected": "Dracula",
   "hint": "Give each book a `finished` attribute."
  },
  "unitId": "unit-6",
  "unitTitle": "Unit 6: Classes"
 },
 {
  "id": "imports-and-the-standard-library",
  "num": "7.1",
  "title": "Imports and the Standard Library",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "You do not have to write everything yourself. A module is a file of reusable code. The modules that come with Python form the standard library.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "You do not have to write everything yourself. A **module** is a file of reusable code. The modules that come with Python form the **standard library**."
     }
    ]
   },
   {
    "heading": "Importing a module",
    "blocks": [
     {
      "code": "import math\n\nprint(math.ceil(4.2))\nprint(math.sqrt(49))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "5\n7.0"
     },
     {
      "p": "`import math` makes the module available. The dot in `math.ceil` shows that `ceil`, which rounds up, comes from `math`."
     }
    ]
   },
   {
    "heading": "Random choices",
    "blocks": [
     {
      "code": "import random\n\nmovies = [\"Up\", \"Jaws\", \"Coco\"]\nprint(random.choice(movies))\nprint(random.sample(movies, 2))"
     },
     {
      "p": "The output varies. `choice` selects one item and `sample` selects several different ones."
     },
     {
      "p": "Computer-generated randomness starts from a number called a **seed**. Calling `random.seed(7)` first produces the same choices on every run of the same Python version, which helps when testing."
     },
     {
      "p": "Place imports at the top of the file, so readers can see what a program depends on. Before writing a common tool, check whether the standard library already has it."
     }
    ]
   },
   {
    "heading": "Finding what a module offers",
    "blocks": [
     {
      "code": "import statistics\n\ntimes = [31, 29, 33]\nprint(statistics.mean(times))\nprint(statistics.median(times))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "31\n31"
     },
     {
      "p": "The official documentation lists each module's functions and explains their behavior. In an interactive Python session, `help(statistics.median)` shows a short description. You do not need to memorize the library. Learn what kinds of problems it covers, then look up the details when you need them. Importing a module once makes all its functions available through its name."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Use `random.sample` to print three different meals chosen from a list of six.",
   "starter": "",
   "expected": "",
   "hint": "The output will differ between runs."
  },
  "unitId": "unit-7",
  "unitTitle": "Unit 7: Modules"
 },
 {
  "id": "importing-specific-names",
  "num": "7.2",
  "title": "Importing Specific Names",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "You can import one tool from a module and use its name directly.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "You can import one tool from a module and use its name directly."
     }
    ]
   },
   {
    "heading": "Working with dates",
    "blocks": [
     {
      "code": "from datetime import date\n\nstart = date(2027, 1, 1)\ntrip = date(2027, 7, 4)\n\nprint((trip - start).days)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "184"
     },
     {
      "p": "`date(year, month, day)` creates a date. Subtracting dates produces a length of time, and `.days` gives it as a number. Python handles month lengths and leap years. A negative result means the second date is earlier."
     },
     {
      "p": "`date.today()` returns the current date."
     }
    ]
   },
   {
    "heading": "Counting with Counter",
    "blocks": [
     {
      "code": "from collections import Counter\n\norders = Counter([\"latte\", \"mocha\", \"latte\"])\nprint(orders.most_common(1))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "[('latte', 2)]"
     },
     {
      "p": "This is the counting dictionary from 4.4, already written."
     },
     {
      "p": "`import datetime` keeps the module name visible, while `from datetime import date` keeps lines shorter. Avoid `from module import *`, which adds many unknown names to your file and can silently replace your own."
     }
    ]
   },
   {
    "heading": "Aliases",
    "blocks": [
     {
      "p": "`as` gives an imported name a shorter or clearer alternative."
     },
     {
      "code": "import datetime as dt\n\nbirthday = dt.date(2027, 3, 14)\nprint(birthday.strftime(\"%B %d, %Y\"))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "March 14, 2027"
     },
     {
      "p": "`strftime` formats a date as text: `%B` is the full month name, `%d` the two-digit day and `%Y` the four-digit year. Use aliases sparingly, mainly where a widely recognized one exists. An unfamiliar abbreviation makes readers return to the top of the file to discover its meaning."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Print the number of days from January 1, 2027 to March 14, 2027.",
   "starter": "",
   "expected": "72",
   "hint": "Subtract two `date` objects and read `.days`."
  },
  "unitId": "unit-7",
  "unitTitle": "Unit 7: Modules"
 },
 {
  "id": "writing-your-own-module",
  "num": "7.3",
  "title": "Writing Your Own Module",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Every `.py` file can be a module. Functions written in one file can be used in another.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Every `.py` file can be a module. Functions written in one file can be used in another."
     }
    ]
   },
   {
    "heading": "Two files",
    "blocks": [
     {
      "code": "# billing.py\ndef add_tax(amount):\n    return amount * 1.08"
     },
     {
      "code": "# main.py\nfrom billing import add_tax\n\nprint(f\"${add_tax(50):.2f}\")"
     },
     {
      "p": "Running `main.py` prints `$54.00`. Both files should be in the same folder, and the module name omits `.py`."
     }
    ]
   },
   {
    "heading": "Code that runs on import",
    "blocks": [
     {
      "p": "Importing a file runs it from top to bottom. To keep a demonstration from running during import, place it under this condition:"
     },
     {
      "code": "def add_tax(amount):\n    return amount * 1.08\n\nif __name__ == \"__main__\":\n    print(add_tax(100))"
     },
     {
      "p": "Python sets `__name__` to `\"__main__\"` in the file you run directly. In an imported file, it holds the module's name."
     },
     {
      "p": "Do not name your files after standard modules such as `random.py` or `datetime.py`. Python may import your file instead of the real one, producing confusing errors."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Put `add_tax(amount)` in `billing.py`, import it in `main.py` and print the total for $50.",
   "starter": "",
   "expected": "$54.00",
   "hint": "Keep both files in one folder."
  },
  "unitId": "unit-7",
  "unitTitle": "Unit 7: Modules"
 },
 {
  "id": "pip-and-virtual-environments",
  "num": "7.4",
  "title": "pip and Virtual Environments",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Beyond the standard library, programmers share packages that you can install. A virtual environment keeps each project's packages separate, so versions required",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Beyond the standard library, programmers share **packages** that you can install. A **virtual environment** keeps each project's packages separate, so versions required by one project do not disturb another."
     }
    ]
   },
   {
    "heading": "Creating an environment",
    "blocks": [
     {
      "p": "Type these commands in a terminal, from your project folder:"
     },
     {
      "code": "python -m venv .venv\nsource .venv/bin/activate      # macOS and Linux\n.venv\\Scripts\\activate         # Windows\npython -m pip install rich"
     },
     {
      "p": "Use only the activation line for your system. The first command creates the environment. Activation selects it, and **pip** downloads the package into it."
     }
    ]
   },
   {
    "heading": "Using a package",
    "blocks": [
     {
      "code": "from rich.console import Console\n\nconsole = Console()\nconsole.print(\"Order ready\", style=\"bold green\")"
     },
     {
      "p": "This prints the message in bold green if your terminal supports color."
     }
    ]
   },
   {
    "heading": "Recording dependencies",
    "blocks": [
     {
      "code": "python -m pip freeze > requirements.txt"
     },
     {
      "p": "The file lists installed packages and versions. Another person can run `python -m pip install -r requirements.txt`. Share that file, not the `.venv` folder."
     },
     {
      "p": "Anyone can publish a package, including someone imitating a popular name. Check spelling and the project page before installing."
     }
    ]
   },
   {
    "heading": "Working with an environment day to day",
    "blocks": [
     {
      "p": "Activation applies to the current terminal only. When you open a new one, activate the environment again. Type `deactivate` to leave it. If Python reports `ModuleNotFoundError` for a package you installed, the usual cause is that it was installed into a different environment from the one running your program. Running `python -m pip` helps, because it installs into the same interpreter that `python` refers to."
     },
     {
      "p": "The `.venv` folder can be deleted and rebuilt from `requirements.txt` at any time. If you use version control, exclude that folder from it."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Using `rich`, print a table with one row for a $4.50 latte.",
   "starter": "",
   "expected": "",
   "hint": "Import `Table` from `rich.table`."
  },
  "unitId": "unit-7",
  "unitTitle": "Unit 7: Modules"
 },
 {
  "id": "organizing-a-project",
  "num": "7.5",
  "title": "Organizing a Project",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "As a program grows, one file becomes difficult to navigate. A package is a folder of related modules.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "As a program grows, one file becomes difficult to navigate. A **package** is a folder of related modules."
     }
    ]
   },
   {
    "heading": "A project layout",
    "blocks": [
     {
      "output": "tracker/\n  app.py\n  money/\n    __init__.py\n    storage.py\n    report.py\n  requirements.txt\n  README.md"
     },
     {
      "p": "`__init__.py` can be empty. It marks `money` as a regular package. From `app.py`, you can write:"
     },
     {
      "code": "from money import storage, report"
     },
     {
      "p": "Then call functions as `storage.save(...)` or `report.summarize(...)`."
     }
    ]
   },
   {
    "heading": "Dividing responsibility",
    "blocks": [
     {
      "p": "Group code that changes for the same reason:"
     },
     {
      "list": [
       "`storage.py` reads and writes files.",
       "`report.py` calculates results.",
       "`app.py` handles input and output."
      ]
     },
     {
      "p": "If you later change how data is saved, only the storage module should need attention."
     },
     {
      "p": "A **README** is a short document explaining what the project does and how to run it. Include each command in order. Test it by following it from a clean start and doing nothing it does not mention."
     }
    ]
   },
   {
    "heading": "Running and growing the project",
    "blocks": [
     {
      "p": "Run the program from the project folder, the one containing `app.py`, so that Python can find the `money` package. Keep the entry point small: it should read input, call functions from other modules and show results."
     },
     {
      "code": "def main():\n    print(\"Expense tracker\")\n\nif __name__ == \"__main__\":\n    main()"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Expense tracker"
     },
     {
      "p": "Putting startup code in `main` keeps it from running on import and makes it easier to test. Do not create folders before you need them. Structure should follow the program's real parts."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Move your midpoint project's file-saving functions into `money/storage.py` and import them from `app.py`.",
   "starter": "",
   "expected": "",
   "hint": "Add an empty `money/__init__.py`."
  },
  "unitId": "unit-7",
  "unitTitle": "Unit 7: Modules"
 },
 {
  "id": "assert",
  "num": "8.1",
  "title": "assert",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Running a program once and seeing a correct result does not show that it will stay correct. A test is code that checks other code.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Running a program once and seeing a correct result does not show that it will stay correct. A **test** is code that checks other code."
     }
    ]
   },
   {
    "heading": "Stating expectations",
    "blocks": [
     {
      "code": "def rectangle_area(width, height):\n    return width * height\n\nassert rectangle_area(3, 4) == 12\nassert rectangle_area(0, 4) == 0, \"zero width gives zero area\"\nprint(\"All checks passed.\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "All checks passed."
     },
     {
      "p": "`assert` does nothing when its condition is true. When false, it raises an `AssertionError`, including your message if you supplied one."
     }
    ]
   },
   {
    "heading": "Writing a meaningful check",
    "blocks": [
     {
      "p": "Decide the expected answer yourself before running the function. Copying whatever the function returns only confirms that it does what it does."
     },
     {
      "p": "Change `*` to `+` temporarily. The first assertion should fail. Seeing a test fail shows that it can detect a mistake."
     },
     {
      "p": "Python can be run in a mode that removes `assert` statements, so do not use them to validate a user's input. Raise an exception for that, as in 5.2. Use `assert` to check your own work."
     }
    ]
   },
   {
    "heading": "Testing several kinds of input",
    "blocks": [
     {
      "p": "A useful set of checks covers different situations, not many versions of the same one."
     },
     {
      "code": "def initials(name):\n    return \"\".join(word[0].upper() for word in name.split())\n\nassert initials(\"jane doe\") == \"JD\"\nassert initials(\"  Sam   Lee \") == \"SL\"\nassert initials(\"\") == \"\"\nprint(\"OK\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "OK"
     },
     {
      "p": "`split` separates the words, and `join` combines the first letters. The three checks cover ordinary text, extra spaces and nothing at all. Each could fail for a different reason, which is what makes each worth writing."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `count_vowels(text)`, assert that `\"Ohio\"` gives 3 and then print a success message.",
   "starter": "",
   "expected": "All checks passed.",
   "hint": "Lowercase the text first."
  },
  "unitId": "unit-8",
  "unitTitle": "Unit 8: Testing"
 },
 {
  "id": "pytest",
  "num": "8.2",
  "title": "pytest",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "pytest is a popular tool that finds tests, runs them and reports the results. Install it with `python -m pip install pytest`.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "**pytest** is a popular tool that finds tests, runs them and reports the results. Install it with `python -m pip install pytest`."
     }
    ]
   },
   {
    "heading": "A test file",
    "blocks": [
     {
      "code": "# shout.py\ndef shout(text):\n    return text.upper() + \"!\""
     },
     {
      "code": "# test_shout.py\nfrom shout import shout\n\ndef test_shout_uppercases_text():\n    assert shout(\"go\") == \"GO!\"\n\ndef test_shout_handles_empty_text():\n    assert shout(\"\") == \"!\""
     },
     {
      "p": "Run `pytest` in the folder. It looks for files named `test_*.py` and functions beginning with `test_`. When an assertion fails, pytest shows the values that did not match, and the remaining tests still run."
     },
     {
      "p": "Name each test after the behavior it checks. A failing name then tells you what broke."
     }
    ]
   },
   {
    "heading": "Comparing decimals",
    "blocks": [
     {
      "p": "Computers store many decimal numbers approximately: `0.1 + 0.2` displays as `0.30000000000000004`. Use `pytest.approx`:"
     },
     {
      "code": "import pytest\n\ndef test_decimal_sum():\n    assert 0.1 + 0.2 == pytest.approx(0.3)"
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "In `test_shout.py`, write one test proving that `shout(\"go\")` returns `\"GO!\"`, and run it with pytest.",
   "starter": "",
   "expected": "",
   "hint": "The function name must start with `test_`."
  },
  "unitId": "unit-8",
  "unitTitle": "Unit 8: Testing"
 },
 {
  "id": "testing-edge-cases",
  "num": "8.3",
  "title": "Testing Edge Cases",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Code often works for typical input and fails at the limits. These limits are called edge cases: zero, one, empty values, negative numbers and the first or last ",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Code often works for typical input and fails at the limits. These limits are called **edge cases**: zero, one, empty values, negative numbers and the first or last item."
     }
    ]
   },
   {
    "heading": "Testing for errors",
    "blocks": [
     {
      "p": "Sometimes the correct behavior is to raise an exception."
     },
     {
      "code": "import pytest\n\ndef per_person(total, people):\n    if people < 1:\n        raise ValueError(\"At least one person is required.\")\n    return total / people\n\ndef test_rejects_zero_people():\n    with pytest.raises(ValueError):\n        per_person(50, 0)"
     },
     {
      "p": "The test passes only if the code inside `with` raises `ValueError`."
     }
    ]
   },
   {
    "heading": "Many cases, one test",
    "blocks": [
     {
      "code": "import pytest\n\n@pytest.mark.parametrize(\"text, length\", [\n    (\"\", 0),\n    (\"a\", 1),\n    (\"Ohio\", 4),\n])\ndef test_length(text, length):\n    assert len(text) == length"
     },
     {
      "p": "`parametrize` runs the function once for each tuple and reports each case separately. Adding a case takes one line."
     },
     {
      "p": "When you discover a bug, write a test that reproduces it before fixing it. The test then warns you if the problem returns."
     }
    ]
   },
   {
    "heading": "Deciding what is correct",
    "blocks": [
     {
      "p": "An edge case is partly a design question. What should the average of an empty list be? It might raise an error or return `None`. Either can be defended, but the program must choose, and the test records that choice for later readers."
     },
     {
      "p": "Boundaries in conditions deserve particular attention. If shipping is free for orders of $50 or more, test $49.99, $50 and $50.01. A mistake between `>` and `>=` shows only at exactly 50. Testing values far from the boundary would pass with either operator and reveal nothing."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write a pytest test proving that `per_person(50, 0)` raises `ValueError`.",
   "starter": "",
   "expected": "",
   "hint": "Use `with pytest.raises(ValueError):`."
  },
  "unitId": "unit-8",
  "unitTitle": "Unit 8: Testing"
 },
 {
  "id": "writing-tests-first",
  "num": "8.4",
  "title": "Writing Tests First",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "In test-driven development, you write a test before the code it checks.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "In **test-driven development**, you write a test before the code it checks."
     }
    ]
   },
   {
    "heading": "The cycle",
    "blocks": [
     {
      "list": [
       "Write a test for behavior that does not exist yet.",
       "Run it and confirm that it fails.",
       "Write the simplest code that passes.",
       "Improve the code and run the tests again."
      ]
     },
     {
      "p": "Writing the test first forces you to decide the function's name, input and output."
     }
    ]
   },
   {
    "heading": "An example: splitting money",
    "blocks": [
     {
      "p": "Dividing $10.00 among three people cannot give equal whole cents. Work in cents using integers."
     },
     {
      "code": "base, extra = divmod(1000, 3)\nprint(base, extra)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "333 1"
     },
     {
      "p": "`divmod` returns the whole quotient and the remainder. Each person pays 333 cents, and one person pays one extra."
     },
     {
      "p": "The tests can describe the guarantees:"
     },
     {
      "code": "from split import split_cents\n\ndef test_shares_add_up():\n    assert sum(split_cents(1000, 3)) == 1000\n\ndef test_shares_are_fair():\n    shares = split_cents(1000, 3)\n    assert max(shares) - min(shares) <= 1"
     },
     {
      "p": "`sum`, `max` and `min` give the total, largest and smallest values in a list."
     }
    ]
   },
   {
    "heading": "Why watch the test fail",
    "blocks": [
     {
      "p": "A new test that passes immediately may be checking the wrong thing. Perhaps it is not collected because its name lacks the `test_` prefix, or its assertion is always true. Seeing it fail first, for the reason you expected, shows that it is connected to the behavior."
     },
     {
      "p": "Take small steps. Write one test, make it pass and only then write the next. When a step proves difficult, the test was probably too large, or the function is doing more than one job. Test-first work is not required for all code, but it is especially useful where the rules are clear and mistakes are costly."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `split_cents(total, people)` so that it returns fair shares, and print the result for 1000 cents and 3 people.",
   "starter": "",
   "expected": "[334, 333, 333]",
   "hint": "Use `divmod` and give the extra cents to the first people."
  },
  "unitId": "unit-8",
  "unitTitle": "Unit 8: Testing"
 },
 {
  "id": "testing-a-larger-problem",
  "num": "8.5",
  "title": "Testing a Larger Problem",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Testing helps most when a problem has several steps. Consider friends settling costs after a road trip.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Testing helps most when a problem has several steps. Consider friends settling costs after a road trip."
     }
    ]
   },
   {
    "heading": "Balances",
    "blocks": [
     {
      "code": "paid = {\"Mike\": 90, \"Sarah\": 30, \"Chris\": 0}\nshare = sum(paid.values()) / len(paid)\n\nfor name, amount in paid.items():\n    print(name, amount - share)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Mike 50.0\nSarah -10.0\nChris -40.0"
     },
     {
      "p": "`values()` gives the dictionary's values. A positive **balance** means the person should receive money, and a negative one means the person owes it. Balances add up to zero."
     }
    ]
   },
   {
    "heading": "Testing properties",
    "blocks": [
     {
      "p": "Several different lists of payments may settle the same balances. Instead of requiring one exact list, test what every correct answer must satisfy:"
     },
     {
      "list": [
       "No payment is zero or negative.",
       "After all payments, every balance is zero.",
       "An empty group produces no payments."
      ]
     },
     {
      "p": "A test like this checks a **property** of the result."
     },
     {
      "p": "Build the solution in two functions, one for balances and one for payments, and test the first before beginning the second. Work in cents to avoid rounding problems."
     }
    ]
   },
   {
    "heading": "Organizing several tests",
    "blocks": [
     {
      "p": "A helper function can remove repetition from related tests."
     },
     {
      "code": "def apply_payments(balances, payments):\n    result = balances.copy()\n    for payer, receiver, amount in payments:\n        result[payer] += amount\n        result[receiver] -= amount\n    return result\n\nstart = {\"Mike\": 50, \"Sarah\": -50}\nprint(apply_payments(start, [(\"Sarah\", \"Mike\", 50)]))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "{'Mike': 0, 'Sarah': 0}"
     },
     {
      "p": "Paying raises the payer's balance toward zero and lowers the receiver's. Your tests can use this helper to confirm that every balance ends at zero, whichever payments `settle` chooses."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `settle(balances)` for `{\"Mike\": 50, \"Sarah\": -10, \"Chris\": -40}` and print the (payer, receiver, amount) tuples.",
   "starter": "",
   "expected": "[('Sarah', 'Mike', 10), ('Chris', 'Mike', 40)]",
   "hint": "Each person who owes pays Mike in this example."
  },
  "unitId": "unit-8",
  "unitTitle": "Unit 8: Testing"
 },
 {
  "id": "big-o-basics",
  "num": "9.1",
  "title": "Big-O Basics",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Programs that are quick with ten items may be slow with ten million. Big-O notation describes how the number of steps grows as input grows.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Programs that are quick with ten items may be slow with ten million. **Big-O notation** describes how the number of steps grows as input grows."
     }
    ]
   },
   {
    "heading": "Common growth rates",
    "blocks": [
     {
      "list": [
       "**O(1)**, constant: the work stays about the same. Reading `items[5]`.",
       "**O(log n)**, logarithmic: each step removes half the data.",
       "**O(n)**, linear: the work grows with the number of items.",
       "**O(n²)**, quadratic: every item is compared with every item."
      ]
     }
    ]
   },
   {
    "heading": "Two ways to search",
    "blocks": [
     {
      "code": "def linear_search(items, target):\n    steps = 0\n    for item in items:\n        steps += 1\n        if item == target:\n            return steps\n\ndef binary_search(items, target):\n    low, high = 0, len(items) - 1\n    steps = 0\n    while low <= high:\n        steps += 1\n        middle = (low + high) // 2\n        if items[middle] == target:\n            return steps\n        if items[middle] < target:\n            low = middle + 1\n        else:\n            high = middle - 1\n\nnumbers = list(range(1000))\nprint(linear_search(numbers, 999))\nprint(binary_search(numbers, 999))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "1000\n10"
     },
     {
      "p": "**Binary search** checks the middle and discards the half that cannot contain the target. It requires sorted data."
     },
     {
      "p": "Big-O does not measure seconds. It describes the shape of growth. Watch for hidden loops: `x in some_list` may inspect every item."
     }
    ]
   },
   {
    "heading": "Ignoring constants",
    "blocks": [
     {
      "p": "Big-O keeps only the fastest-growing part of the work. A function that loops over a list twice performs about 2n steps, but is still described as O(n), because doubling the data still roughly doubles the work. Two loops **nested** inside one another give n × n steps, or O(n²)."
     },
     {
      "p": "For small inputs, a simple O(n) search may be faster in practice than preparing data for a cleverer method. Sorting a list just to search it once is wasted effort, since sorting costs more than one pass. Choose based on how large the data is and how often the operation runs."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `binary_search(items, target)` that returns the number of checks, and print it for target 999 in `list(range(1000))`.",
   "starter": "",
   "expected": "10",
   "hint": "Count one step for each middle value you check."
  },
  "unitId": "unit-9",
  "unitTitle": "Unit 9: Data Structures"
 },
 {
  "id": "stacks",
  "num": "9.2",
  "title": "Stacks",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A stack follows the rule \"last in, first out\". The most recently added item is the first removed, as with a pile of plates.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A **stack** follows the rule \"last in, first out\". The most recently added item is the first removed, as with a pile of plates."
     }
    ]
   },
   {
    "heading": "A list as a stack",
    "blocks": [
     {
      "code": "history = []\nhistory.append(\"home\")\nhistory.append(\"products\")\nhistory.append(\"cart\")\n\nprint(history.pop())\nprint(history[-1])"
     },
     {
      "p": "Output:"
     },
     {
      "output": "cart\nproducts"
     },
     {
      "p": "`append` **pushes** an item onto the top. `pop` removes the top item and returns it. `history[-1]` looks at the top without removing it. Popping an empty list raises `IndexError`, so check `if history:` first."
     }
    ]
   },
   {
    "heading": "Where stacks appear",
    "blocks": [
     {
      "p": "A browser's Back button and an editor's Undo command follow this order. Python also keeps a stack of active function calls, which appears in error reports."
     },
     {
      "p": "Undo and redo can use two stacks. Undo moves the latest action to the redo stack. Redo moves it back. A new action clears the redo stack, because the old future no longer applies."
     },
     {
      "p": "Stacks also check brackets: push each opening bracket, and when a closing one arrives, pop and compare. The stack should be empty at the end."
     }
    ]
   },
   {
    "heading": "Wrapping the rule in a class",
    "blocks": [
     {
      "code": "class Stack:\n    def __init__(self):\n        self.items = []\n\n    def push(self, item):\n        self.items.append(item)\n\n    def pop(self):\n        if not self.items:\n            return None\n        return self.items.pop()\n\nstack = Stack()\nstack.push(\"draft\")\nprint(stack.pop())\nprint(stack.pop())"
     },
     {
      "p": "Output:"
     },
     {
      "output": "draft\nNone"
     },
     {
      "p": "The class offers only stack operations and handles the empty case in one place. Both push and pop take O(1) time on average. Removing from the start of a list would not, which is why the top is kept at the end."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `is_balanced(text)` for `()[]{}` and print the results for `\"([])\"` and `\"([)]\"`.",
   "starter": "",
   "expected": "True\nFalse",
   "hint": "Push openers and compare each closer with the popped one."
  },
  "unitId": "unit-9",
  "unitTitle": "Unit 9: Data Structures"
 },
 {
  "id": "queues",
  "num": "9.3",
  "title": "Queues",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A queue follows the rule \"first in, first out\". The person who has waited longest is served next.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A **queue** follows the rule \"first in, first out\". The person who has waited longest is served next."
     }
    ]
   },
   {
    "heading": "Using deque",
    "blocks": [
     {
      "code": "from collections import deque\n\nline = deque([\"Ethan\", \"Grace\"])\nline.append(\"Noah\")\n\nprint(line.popleft())\nprint(list(line))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Ethan\n['Grace', 'Noah']"
     },
     {
      "p": "`deque`, pronounced \"deck\", adds and removes items efficiently at both ends. `append` adds to the back and `popleft` removes from the front."
     }
    ]
   },
   {
    "heading": "Why not a list?",
    "blocks": [
     {
      "p": "`list.pop(0)` also removes the first item, but every remaining item must shift forward. That is O(n) work. `popleft` is O(1)."
     }
    ]
   },
   {
    "heading": "Simulating waiting",
    "blocks": [
     {
      "p": "You can model a queue without waiting in real time. Store the current minute in a `clock` variable. When a customer is served, add the service time to the clock. A customer's wait is the starting minute minus the arrival minute."
     },
     {
      "p": "Queues appear wherever requests are processed in arrival order, such as print jobs, support tickets and drive-through orders."
     }
    ]
   },
   {
    "heading": "Adding work while serving",
    "blocks": [
     {
      "p": "A queue can grow while it is being processed, which models tasks that create further tasks."
     },
     {
      "code": "from collections import deque\n\njobs = deque([\"report\"])\nwhile jobs:\n    job = jobs.popleft()\n    print(job)\n    if job == \"report\":\n        jobs.append(\"email report\")"
     },
     {
      "p": "Output:"
     },
     {
      "output": "report\nemail report"
     },
     {
      "p": "The loop continues until the deque is empty. New jobs join the back, so anything already waiting is handled first. If every job always added another, the loop would never end. Page 9.7 uses this same pattern to explore a network."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Serve `(\"Ethan\", 20)`, `(\"Grace\", 15)` and `(\"Noah\", 30)` from a deque, all arriving at minute 0, and print the average wait to one decimal.",
   "starter": "",
   "expected": "18.3",
   "hint": "Add each wait before advancing the clock."
  },
  "unitId": "unit-9",
  "unitTitle": "Unit 9: Data Structures"
 },
 {
  "id": "linked-lists",
  "num": "9.4",
  "title": "Linked Lists",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A Python list supports access by position. A linked list instead connects separate objects, each pointing to the next.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A Python list supports access by position. A **linked list** instead connects separate objects, each pointing to the next."
     }
    ]
   },
   {
    "heading": "Nodes",
    "blocks": [
     {
      "code": "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None\n\nhead = Node(\"Boston\")\nhead.next = Node(\"Albany\")\nhead.next.next = Node(\"Buffalo\")\n\ncurrent = head\nwhile current is not None:\n    print(current.value)\n    current = current.next"
     },
     {
      "p": "Output:"
     },
     {
      "output": "Boston\nAlbany\nBuffalo"
     },
     {
      "p": "Each object is a **node**. The first is the **head**, and the final node's `next` is `None`. A loop follows the links one at a time."
     }
    ]
   },
   {
    "heading": "Trade-offs",
    "blocks": [
     {
      "p": "Inserting after a known node changes two links and moves nothing. However, reaching the fifth item requires walking from the head."
     },
     {
      "p": "Set links in a safe order. First point the new node to the rest of the chain, then point the previous node to the new one. Reversing these steps loses the rest of the list."
     },
     {
      "p": "You will rarely build linked lists in everyday Python. They are good practice with references between objects, which trees and graphs also use."
     }
    ]
   },
   {
    "heading": "Adding to the end",
    "blocks": [
     {
      "p": "To append, walk to the node whose `next` is `None` and attach the new one there. An empty list is a special case, because there is no node to walk from: the new node becomes the head."
     },
     {
      "p": "Walking the list takes O(n) time. A list class can also remember its last node, called the **tail**, to append in O(1), at the cost of keeping that reference correct after every removal. This is a common trade in data structures: storing extra information makes one operation faster and gives every other operation more to maintain."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Build a linked list of Boston, Albany and Buffalo, remove the first node and print the rest.",
   "starter": "",
   "expected": "Albany\nBuffalo",
   "hint": "Move `head` to the next node."
  },
  "unitId": "unit-9",
  "unitTitle": "Unit 9: Data Structures"
 },
 {
  "id": "hash-tables",
  "num": "9.5",
  "title": "Hash Tables",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A dictionary can find a key without checking every entry. It uses a hash table.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A dictionary can find a key without checking every entry. It uses a **hash table**."
     }
    ]
   },
   {
    "heading": "From key to position",
    "blocks": [
     {
      "p": "A **hash function** converts a key into a number. The remainder after division selects a slot, called a **bucket**."
     },
     {
      "code": "def bucket_for(key):\n    total = 0\n    for letter in key:\n        total += ord(letter)\n    return total % 8\n\nprint(bucket_for(\"cat\"))\nprint(bucket_for(\"act\"))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "0\n0"
     },
     {
      "p": "`ord` gives the number that represents a character. `% 8` keeps the result between 0 and 7."
     }
    ]
   },
   {
    "heading": "Collisions",
    "blocks": [
     {
      "p": "The two words have the same letters, so their totals match. When different keys share a bucket, it is a **collision**. One solution stores a list of (key, value) pairs in each bucket and searches only that list."
     },
     {
      "p": "If all keys land in one bucket, lookup becomes linear. Good hash functions spread keys out, and Python's dictionaries also grow as they fill. On average, their lookups take O(1) time."
     },
     {
      "p": "This example is deliberately simple. Python's own hashing is more sophisticated."
     }
    ]
   },
   {
    "heading": "What can be a key",
    "blocks": [
     {
      "p": "Dictionary keys and set members must be **hashable**, which means their hash does not change while stored. Strings, numbers and tuples of these qualify. Lists do not, because their contents can change, which would move them to a different bucket and make them impossible to find. Python raises `TypeError` if you try."
     },
     {
      "p": "A dictionary also compares keys for equality after finding the bucket, so a collision never returns the wrong value. It only costs extra comparisons. This is why both the hash and equality matter."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Build a `HashTable` with `put` and `get`, store `cat` as 1 and `act` as 2 and print both values.",
   "starter": "",
   "expected": "1\n2",
   "hint": "Each bucket holds a list of pairs."
  },
  "unitId": "unit-9",
  "unitTitle": "Unit 9: Data Structures"
 },
 {
  "id": "trees",
  "num": "9.6",
  "title": "Trees",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A tree is a structure that branches from one starting point. Folders on a computer are a familiar example.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A **tree** is a structure that branches from one starting point. Folders on a computer are a familiar example."
     }
    ]
   },
   {
    "heading": "A tree of folders",
    "blocks": [
     {
      "code": "photos = {\"name\": \"Photos\", \"folders\": [\n    {\"name\": \"Texas\", \"folders\": []},\n    {\"name\": \"Maine\", \"folders\": [\n        {\"name\": \"Coast\", \"folders\": []}]}]}\n\ndef count_folders(folder):\n    total = 1\n    for child in folder[\"folders\"]:\n        total += count_folders(child)\n    return total\n\nprint(count_folders(photos))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "4"
     },
     {
      "p": "The top item is the **root**. Each item is a **node**, items below it are its **children** and a node without children is a **leaf**."
     }
    ]
   },
   {
    "heading": "Recursion",
    "blocks": [
     {
      "p": "`count_folders` calls itself for every child. This is **recursion**. It works because each child folder is a smaller tree with the same structure."
     },
     {
      "p": "A recursive function needs a **base case**, where it stops calling itself. Here, a folder with no children skips the loop and returns 1. Without a stopping point, Python raises `RecursionError`."
     },
     {
      "p": "To understand the function, check one folder and trust that each recursive call solves its own branch."
     }
    ]
   },
   {
    "heading": "Following recursive calls",
    "blocks": [
     {
      "code": "def add_up(number):\n    if number == 0:\n        return 0\n    return number + add_up(number - 1)\n\nprint(add_up(3))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "6"
     },
     {
      "p": "`add_up(3)` waits for `add_up(2)`, which waits for `add_up(1)`, which waits for `add_up(0)`. The base case returns 0, and the waiting calls then finish in reverse order. Every call must move closer to the base case. Very deep recursion reaches Python's limit, so a plain loop is better for long, straight sequences."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `depth(folder)` for the `photos` tree in this lesson and print the result.",
   "starter": "",
   "expected": "3",
   "hint": "A folder with no children has a depth of 1."
  },
  "unitId": "unit-9",
  "unitTitle": "Unit 9: Data Structures"
 },
 {
  "id": "graphs-and-breadth-first-search",
  "num": "9.7",
  "title": "Graphs and Breadth-First Search",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A graph consists of points, called nodes, joined by links, called edges. Friend networks and road maps are graphs. Unlike a tree, a graph can contain loops.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A **graph** consists of points, called **nodes**, joined by links, called **edges**. Friend networks and road maps are graphs. Unlike a tree, a graph can contain loops."
     }
    ]
   },
   {
    "heading": "Storing a graph",
    "blocks": [
     {
      "p": "A dictionary can map each person to a list of friends."
     },
     {
      "code": "from collections import deque\n\nfriends = {\n    \"You\": [\"Jake\", \"Emma\"],\n    \"Jake\": [\"You\", \"Liam\"],\n    \"Emma\": [\"You\"],\n    \"Liam\": [\"Jake\"],\n}\n\nqueue = deque([\"You\"])\nseen = {\"You\"}\nwhile queue:\n    person = queue.popleft()\n    print(person)\n    for friend in friends[person]:\n        if friend not in seen:\n            seen.add(friend)\n            queue.append(friend)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "You\nJake\nEmma\nLiam"
     }
    ]
   },
   {
    "heading": "How it works",
    "blocks": [
     {
      "p": "**Breadth-first search**, or BFS, visits all direct neighbors before moving farther away. The queue keeps that order. The `seen` set prevents visiting a person twice, which would otherwise repeat forever."
     },
     {
      "p": "Because BFS explores in order of distance, the first time it reaches a target, it has used the fewest edges. To recover the route, store whole paths in the queue: `path + [friend]` creates a longer path."
     }
    ]
   },
   {
    "heading": "Directed and undirected links",
    "blocks": [
     {
      "p": "A friendship usually goes both ways, so each person appears in the other's list. Such a graph is **undirected**. Following someone on social media may go only one way, which makes the graph **directed**: you list only the links that leave each node."
     },
     {
      "p": "BFS finds the path with the fewest edges. It does not account for distances or costs attached to edges. A road map, where one road is much longer than another, needs a different method, such as Dijkstra's algorithm. Choosing the right representation comes first, and the search follows from it."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write `shortest_path(friends, start, target)` and print the path from `You` to `Liam` in this lesson's graph.",
   "starter": "",
   "expected": "['You', 'Jake', 'Liam']",
   "hint": "Put whole paths in the queue."
  },
  "unitId": "unit-9",
  "unitTitle": "Unit 9: Data Structures"
 },
 {
  "id": "list-comprehensions",
  "num": "10.1",
  "title": "List Comprehensions",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Building a new list from another is common. A list comprehension expresses it in one statement.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Building a new list from another is common. A **list comprehension** expresses it in one statement."
     }
    ]
   },
   {
    "heading": "From loop to comprehension",
    "blocks": [
     {
      "code": "prices = [12, 8, 5]\n\ncheap = []\nfor price in prices:\n    if price < 10:\n        cheap.append(price)\n\nsame = [price for price in prices if price < 10]\ndoubled = [price * 2 for price in prices]\nprint(cheap, same)\nprint(doubled)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "[8, 5] [8, 5]\n[24, 16, 10]"
     },
     {
      "p": "The part after `for` supplies each value. The optional `if` filters it. The expression at the front determines what enters the new list. The original list is unchanged."
     },
     {
      "p": "You can unpack tuples in the same place:"
     },
     {
      "code": "names = [name for name, age in [(\"Ava\", 20), (\"Ben\", 22)]]"
     }
    ]
   },
   {
    "heading": "When to use a loop",
    "blocks": [
     {
      "p": "A short comprehension is easy to scan. One with several loops and conditions is difficult to read, so use an ordinary loop. Also use a loop when you want to perform actions such as printing, rather than build a list."
     }
    ]
   },
   {
    "heading": "Choosing a value for every item",
    "blocks": [
     {
      "p": "A condition after `for` removes items. To keep every item but choose between two results, place a conditional expression at the front."
     },
     {
      "code": "scores = [45, 80, 62]\n\npassed = [score for score in scores if score >= 60]\nlabels = [\"pass\" if score >= 60 else \"fail\" for score in scores]\n\nprint(passed)\nprint(labels)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "[80, 62]\n['fail', 'pass', 'pass']"
     },
     {
      "p": "The first result is shorter than the input. The second has the same length, with one label for each score."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "From `[(\"Up\", 8.3), (\"Jaws\", 8.1), (\"Cats\", 2.8)]`, print the titles rated at least 8 using a comprehension.",
   "starter": "",
   "expected": "['Up', 'Jaws']",
   "hint": "Unpack each tuple."
  },
  "unitId": "unit-10",
  "unitTitle": "Unit 10: Functional Style"
 },
 {
  "id": "dictionary-and-set-comprehensions",
  "num": "10.2",
  "title": "Dictionary and Set Comprehensions",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "The same pattern builds dictionaries and sets.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "The same pattern builds dictionaries and sets."
     }
    ]
   },
   {
    "heading": "Two forms",
    "blocks": [
     {
      "code": "words = [\"map\", \"lake\", \"map\"]\n\nlengths = {word: len(word) for word in words}\nsizes = {len(word) for word in words}\n\nprint(lengths)\nprint(sorted(sizes))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "{'map': 3, 'lake': 4}\n[3, 4]"
     },
     {
      "p": "A `key: value` expression inside braces creates a dictionary. A single expression creates a set."
     }
    ]
   },
   {
    "heading": "Duplicate keys",
    "blocks": [
     {
      "p": "`\"map\"` appears twice, but dictionary keys are unique. A later value replaces an earlier one without warning. This matters when swapping keys and values:"
     },
     {
      "code": "phones = {\"Ava\": \"Pixel\", \"Ben\": \"Pixel\"}\nowners = {phone: name for name, phone in phones.items()}\nprint(owners)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "{'Pixel': 'Ben'}"
     },
     {
      "p": "To keep every match, store lists:"
     },
     {
      "code": "groups = {}\nfor name, phone in phones.items():\n    groups.setdefault(phone, []).append(name)"
     },
     {
      "p": "`setdefault` returns the value for a key, first inserting the given default if the key is absent."
     }
    ]
   },
   {
    "heading": "Filtering a dictionary",
    "blocks": [
     {
      "p": "A dictionary comprehension can also filter, using `items()` to receive each pair."
     },
     {
      "code": "stock = {\"tea\": 0, \"coffee\": 12, \"cocoa\": 3}\n\navailable = {item: count for item, count in stock.items() if count > 0}\nprint(available)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "{'coffee': 12, 'cocoa': 3}"
     },
     {
      "p": "The original dictionary is unchanged. Building a new one is also safer than deleting keys during a loop, since changing a dictionary's size while iterating over it raises `RuntimeError`."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Group `[(\"Emma\", \"Austen\"), (\"Persuasion\", \"Austen\"), (\"Dracula\", \"Stoker\")]` by author and print the dictionary.",
   "starter": "",
   "expected": "{'Austen': ['Emma', 'Persuasion'], 'Stoker': ['Dracula']}",
   "hint": "Use `setdefault`."
  },
  "unitId": "unit-10",
  "unitTitle": "Unit 10: Functional Style"
 },
 {
  "id": "map-filter-and-lambda",
  "num": "10.3",
  "title": "map, filter and lambda",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "In Python, functions are values. You can pass one to another function.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "In Python, functions are values. You can pass one to another function."
     }
    ]
   },
   {
    "heading": "Sorting with a key",
    "blocks": [
     {
      "code": "movies = [(\"Jaws\", 124), (\"Up\", 96)]\n\ndef get_length(movie):\n    return movie[1]\n\nprint(sorted(movies, key=get_length))\nprint(sorted(movies, key=lambda movie: movie[1], reverse=True))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "[('Up', 96), ('Jaws', 124)]\n[('Jaws', 124), ('Up', 96)]"
     },
     {
      "p": "`key` tells `sorted` what to compare. `get_length` is passed without parentheses, so `sorted` can call it. A **lambda** is a small unnamed function: parameters appear before the colon and the returned expression after it."
     }
    ]
   },
   {
    "heading": "map and filter",
    "blocks": [
     {
      "code": "minutes = [96, 124]\n\nprint(list(map(lambda m: m / 60, minutes)))\nprint(list(filter(lambda m: m > 100, minutes)))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "[1.6, 2.066666666666667]\n[124]"
     },
     {
      "p": "`map` applies a function to each item. `filter` keeps items for which the function is true. Both produce values when requested, so `list()` collects them."
     },
     {
      "p": "Comprehensions often express the same work more clearly. If a lambda needs explanation, define a named function."
     }
    ]
   },
   {
    "heading": "Sorting by two things",
    "blocks": [
     {
      "p": "A key function can return a tuple. Python compares the first elements and uses the second only to break ties."
     },
     {
      "code": "books = [(\"Emma\", 4), (\"Dune\", 5), (\"Beloved\", 5)]\n\nranked = sorted(books, key=lambda book: (-book[1], book[0]))\nprint(ranked)"
     },
     {
      "p": "Output:"
     },
     {
      "output": "[('Beloved', 5), ('Dune', 5), ('Emma', 4)]"
     },
     {
      "p": "The minus sign puts higher ratings first, while titles stay alphabetical. `max` and `min` accept a `key` argument as well, so you can find the longest movie without sorting the whole list."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "From `[(\"Yellow\", 266), (\"Dreams\", 214), (\"Believer\", 204)]`, print the names of songs under 240 seconds, shortest first.",
   "starter": "",
   "expected": "['Believer', 'Dreams']",
   "hint": "Sort with a `lambda`, then filter."
  },
  "unitId": "unit-10",
  "unitTitle": "Unit 10: Functional Style"
 },
 {
  "id": "generators",
  "num": "10.4",
  "title": "Generators",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "A list stores all its values at once. A generator produces one value at a time, only when requested.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "A list stores all its values at once. A **generator** produces one value at a time, only when requested."
     }
    ]
   },
   {
    "heading": "yield",
    "blocks": [
     {
      "code": "def countdown(start):\n    while start > 0:\n        yield start\n        start -= 1\n\nnumbers = countdown(3)\nprint(next(numbers))\nprint(next(numbers))\nprint(list(numbers))\nprint(list(numbers))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "3\n2\n[1]\n[]"
     },
     {
      "p": "`yield` sends out a value and pauses the function, preserving its variables. The next request resumes after the pause. `next` requests one value, and a `for` loop requests them repeatedly."
     },
     {
      "p": "A generator can be consumed only once. After it finishes, it produces nothing. Create a new one if you need the values again."
     }
    ]
   },
   {
    "heading": "Endless sequences",
    "blocks": [
     {
      "p": "A generator can use `while True` safely, because it advances only when asked. `itertools.islice(numbers, 5)` takes a limited number of values."
     },
     {
      "p": "Dates can be advanced with `timedelta`, imported from `datetime`: `day + timedelta(days=1)`."
     }
    ]
   },
   {
    "heading": "Generator expressions",
    "blocks": [
     {
      "p": "A comprehension written with parentheses creates a generator."
     },
     {
      "code": "prices = [3, 5, 8]\ndoubled = (price * 2 for price in prices)\n\nprint(next(doubled))\nprint(sum(doubled))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "6\n26"
     },
     {
      "p": "The first value was consumed by `next`, so `sum` adds only the remaining 10 and 16. When passing a generator expression directly to a function, the extra parentheses can be omitted, as in `sum(price * 2 for price in prices)`. No intermediate list is built."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Write a generator of weekly dates starting January 1, 2027 and print the first three.",
   "starter": "",
   "expected": "2027-01-01\n2027-01-08\n2027-01-15",
   "hint": "Use `timedelta(weeks=1)` and `islice`."
  },
  "unitId": "unit-10",
  "unitTitle": "Unit 10: Functional Style"
 },
 {
  "id": "generator-pipelines",
  "num": "10.5",
  "title": "Generator Pipelines",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "Generators can be connected so that each performs one stage of a task. This is called a pipeline.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "Generators can be connected so that each performs one stage of a task. This is called a **pipeline**."
     }
    ]
   },
   {
    "heading": "Connecting stages",
    "blocks": [
     {
      "code": "def strip_lines(lines):\n    for line in lines:\n        yield line.strip()\n\ndef skip_blank(lines):\n    for line in lines:\n        if line:\n            yield line\n\nraw = [\"  coffee \", \"\", \"books\\n\"]\nresult = skip_blank(strip_lines(raw))\nprint(list(result))"
     },
     {
      "p": "Output:"
     },
     {
      "output": "['coffee', 'books']"
     },
     {
      "p": "Nothing is processed until `list` requests values. Each item then passes through both stages before the next one begins. An empty string counts as false, so `if line` removes blank lines."
     }
    ]
   },
   {
    "heading": "Working with large files",
    "blocks": [
     {
      "p": "A file object supplies one line at a time, so a pipeline can process a large file without loading all of it. Totals still need to be stored, but a few sums take far less memory than every line."
     },
     {
      "p": "Each stage can be tested with a small list, as in Unit 8. Invalid records can be handled with exceptions, as in Unit 5. Related stages can live in their own module, as in Unit 7."
     }
    ]
   },
   {
    "heading": "Where errors appear",
    "blocks": [
     {
      "p": "Because a pipeline is lazy, building it runs none of its stages. An error inside a stage appears only when values are requested, often at a `for` loop or `list` call far from where the stage was defined. Read the traceback to find which generator raised it."
     },
     {
      "p": "A file must also remain open while its lines are consumed. If you create the pipeline inside `with` and pull values after the block ends, Python raises `ValueError` because the file is closed. Finish the report inside the block, or let one generator open the file and yield the lines itself."
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Total `[\"food|12.50\", \"bad line\", \"gas|40\", \"food|7.50\"]` by category with a generator pipeline, skipping damaged lines.",
   "starter": "",
   "expected": "{'food': 20.0, 'gas': 40.0}",
   "hint": "Split on `|` and catch `ValueError`."
  },
  "unitId": "unit-10",
  "unitTitle": "Unit 10: Functional Style"
 },
 {
  "id": "final-project-make-something-of-your-own",
  "num": null,
  "title": "Final Project: Make Something of Your Own",
  "day": null,
  "type": "lesson",
  "minutes": 15,
  "description": "This project brings together the whole course. Choose one option.",
  "xp": 25,
  "status": "available",
  "sections": [
   {
    "heading": null,
    "blocks": [
     {
      "p": "This project brings together the whole course. Choose **one** option."
     },
     {
      "p": "| Option | What it does | |---|---| | Library Manager | Tracks books, loans and reading progress | | Workout Log | Records sessions and reports personal bests | | Personal Budget Planner | Sets limits and compares them with spending | | Contact Book | Saves, searches and groups contacts | | Movie Watchlist | Tracks what to watch, ratings and recommendations by genre | | Text Editor with Undo | Edits lines of text with undo and redo |"
     }
    ]
   }
  ],
  "reading": [],
  "workedExample": [],
  "exercise": {
   "type": "python",
   "prompt": "Build your chosen program with at least two classes, your own modules, file storage and pytest tests.",
   "starter": "",
   "expected": "",
   "hint": "Make one feature work from input to saved file before adding another."
  },
  "isProject": true,
  "unitId": "final-project-make-something-of-your-own",
  "unitTitle": "Final Project: Make Something of Your Own"
 }
];
