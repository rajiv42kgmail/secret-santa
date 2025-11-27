import React, { useState } from "react";
import Papa from "papaparse";

const UploadAndProcessCSV = () => {
    const [error, setError] = useState("");

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) {
            setError("Please upload a CSV file.");
            return;
        }
        // Check file type (must be CSV)
        if (file.type !== "text/csv") {
            setError("Only CSV files are allowed.");
            return;
        }
        setError(""); // clear error

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: function (results) {
                const data = results.data; // array of objects
                const names = data.map((x) => x.Employee_Name);

                // Shuffle array to create unique secret child mapping
                let shuffled = [...names];

                // Ensure no one gets themselves — shuffle until valid
                do {
                    shuffled = shuffle([...names]);
                } while (hasSelfMatch(names, shuffled));

                const finaldata = data.map((row, i) => {
                    const childName = shuffled[i];
                    const childInfo = data.find((x) => x.Employee_Name === childName);

                    return {
                        Employee_Name: row.Employee_Name,
                        Employee_EmailID: row.Employee_EmailID,
                        Secret_Child_Name: childName,
                        Secret_Child_EmailID: childInfo.Employee_EmailID,
                    };
                });

                downloadCSV(finaldata);
            },
        });
    };

    // Fisher-Yates Shuffle
    const shuffle = (array) => {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    };

    // Check if any person is assigned to themselves
    const hasSelfMatch = (names, shuffled) => {
        return names.some((name, index) => name === shuffled[index]);
    };

    // Convert to CSV + Download
    const downloadCSV = (dataArray) => {
        let csv = Papa.unparse(dataArray); // easiest way

        const blob = new Blob([csv], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = "secret_santa.csv";
        a.click();

        window.URL.revokeObjectURL(url);
    };

    return (
        <div style={{ padding: 20 }}>
            <h2>Upload & Process CSV in React</h2>

            <input type="file" accept=".csv" onChange={handleFileUpload} />
            {error && <p style={{ color: "red" }}>{error}</p>}
        </div>
    );
};

export default UploadAndProcessCSV;
