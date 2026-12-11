function loadStudents() {

    fetch("/api/students")
    .then(response => response.json())
    .then(data => {

        let list = document.getElementById("studentList");

        list.innerHTML = "";

        data.forEach((student, index) => {

            let div = document.createElement("div");

            div.className = "student";

            div.innerHTML = `
                <h3>${student.name}</h3>
                <p>Գնահատականներ՝ ${student.grades.join(", ")}</p>
                <p>Միջին գնահատական՝ ${student.average.toFixed(2)}</p>
                <p>Արդյունք՝ ${student.status}</p>
                <button class="delete" onclick="deleteStudent(${index})">
                    Ջնջել
                </button>
            `;

            list.appendChild(div);

        });

    });

}

function addStudent() {

    let name = document.getElementById("name").value.trim();

    let gradesText = document.getElementById("grades").value;

    if (name === "" || gradesText.trim() === "") {

        alert("Լրացրու բոլոր դաշտերը");
        return;

    }

    let grades = gradesText.split(",").map(Number);

    fetch("/api/students", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            name: name,
            grades: grades
        })

    })
    .then(response => {

        if (!response.ok) {
            throw new Error("Սխալ տվյալներ");
        }

        return response.json();

    })
    .then(data => {

        alert(data.message);

        document.getElementById("name").value = "";
        document.getElementById("grades").value = "";

        loadStudents();

    })
    .catch(error => alert(error.message));

}

function deleteStudent(index) {

    fetch("/api/students/" + index, {
        method: "DELETE"
    })
    .then(() => {
        loadStudents();
    });

}

loadStudents();
