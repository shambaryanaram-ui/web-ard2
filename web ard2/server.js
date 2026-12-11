const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;

let students = ["Արամ", "Անի", "Դավիթ"];

let grades = [
    [18, 19, 20],
    [15, 17, 16],
    [20, 19, 18]
];

function getStudents() {
    return students;
}

function showMessage() {
    console.log("Կայքը աշխատում է");
}

function calculateAverage(numbers) {

    let sum = 0;

    // for ցիկլ
    for (let i = 0; i < numbers.length; i++) {
        sum = sum + numbers[i];
    }

    return sum / numbers.length;
}

function checkResult(average) {

    if (average >= 18) {
        return "Գերազանց";
    } 
    else if (average >= 14) {
        return "Լավ";
    } 
    else {
        return "Բավարար";
    }
}

function addStudent(name, marks) {

    students.push(name);
    grades.push(marks);

}

function deleteStudent(index) {

    if (index >= 0 && index < students.length) {

        students.splice(index, 1);
        grades.splice(index, 1);

    }

}

function countStudents() {

    let i = 0;

    while (i < students.length) {
        console.log(students[i]);
        i++;
    }

}

function showAllStudents() {

    students.forEach(function(name, index) {

        console.log(name + " - " + grades[index]);

    });

}

showMessage();
countStudents();
showAllStudents();

// Սերվերի ստեղծում
const server = http.createServer((req, res) => {

    // HTML, CSS, JS ֆայլերի ցուցադրում
    if (req.method === "GET" && req.url === "/") {

        const file = path.join(__dirname, "public", "index.html");

        fs.readFile(file, (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end("Սխալ");
                return;
            }

            res.writeHead(200, {
                "Content-Type": "text/html; charset=utf-8"
            });

            res.end(data);
        });

        return;
    }

    if (req.method === "GET" &&
        ["/style.css", "/script.js"].includes(req.url)) {

        const file = path.join(__dirname, "public", req.url.slice(1));

        fs.readFile(file, (err, data) => {

            if (err) {
                res.writeHead(404);
                res.end("Ֆայլը չի գտնվել");
                return;
            }

            const type = req.url.endsWith(".css")
                ? "text/css"
                : "application/javascript";

            res.writeHead(200, {
                "Content-Type": type
            });

            res.end(data);
        });

        return;
    }

    if (req.method === "GET" && req.url === "/api/students") {

        const result = students.map((name, index) => {

            let average = calculateAverage(grades[index]);

            return {
                name: name,
                grades: grades[index],
                average: average,
                status: checkResult(average)
            };

        });

        res.writeHead(200, {
            "Content-Type": "application/json; charset=utf-8"
        });

        res.end(JSON.stringify(result));
        return;
    }

    if (req.method === "POST" && req.url === "/api/students") {

        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {

            try {
                const data = JSON.parse(body);

                if (!data.name || !data.name.trim() ||
                    !Array.isArray(data.grades) ||
                    data.grades.length === 0 ||
                    !data.grades.every(mark =>
                        Number.isFinite(mark) && mark >= 0 && mark <= 20
                    )) {

                    res.writeHead(400);
                    res.end("Սխալ տվյալներ");
                    return;
                }

                addStudent(data.name.trim(), data.grades);

                res.writeHead(200, {
                    "Content-Type": "application/json; charset=utf-8"
                });

                res.end(JSON.stringify({
                    message: "Ուսանողը ավելացվեց"
                }));

            } catch (error) {

                res.writeHead(400);
                res.end("Սխալ հարցում");

            }

        });

        return;
    }

    if (req.method === "DELETE" &&
        req.url.startsWith("/api/students/")) {

        const index = Number(req.url.split("/")[3]);

        if (!Number.isInteger(index) ||
            index < 0 || index >= students.length) {

            res.writeHead(404);
            res.end("Ուսանողը չի գտնվել");
            return;
        }

        deleteStudent(index);

        res.writeHead(200);
        res.end("Ուսանողը ջնջվեց");
        return;
    }

    res.writeHead(404);
    res.end("Էջը չի գտնվել");

});

server.listen(PORT, () => {
    console.log("Կայքը բաց է http://localhost:" + PORT);
});
