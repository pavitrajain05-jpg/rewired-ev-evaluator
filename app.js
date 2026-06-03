const API_URL =
"https://script.google.com/macros/s/AKfycbxHq4PZfCs2-S-9B6W_z-YrSmdXPqkbf2U-3FEuuKSUHYVKpWGRekNSboEBQueqCguLqg/exec";

let modelsData = [];
let questionsData = [];
let reportData = {};

window.onload = async () => {

  await loadModels();
  await loadQuestions();

};

async function loadModels(){

  const response =
    await fetch(
      API_URL +
      "?action=models"
    );

  modelsData =
    await response.json();

  loadBrands();

}

function loadBrands(){

  const brandSelect =
    document.getElementById(
      "brand"
    );

  brandSelect.innerHTML =
    '<option value="">Select Brand</option>';

  const brands =
    [...new Set(
      modelsData
      .slice(1)
      .map(row => row[0])
    )];

  brands.forEach(brand => {

    const option =
      document.createElement(
        "option"
      );

    option.value =
      brand;

    option.textContent =
      brand;

    brandSelect.appendChild(
      option
    );

  });

  brandSelect.addEventListener(
    "change",
    loadModelsDropdown
  );

}

function loadModelsDropdown(){

  const brand =
    document.getElementById(
      "brand"
    ).value;

  const modelSelect =
    document.getElementById(
      "model"
    );

  modelSelect.innerHTML =
    '<option value="">Select Model</option>';

  const models =
    [...new Set(

      modelsData

      .slice(1)

      .filter(row =>
        row[0] === brand
      )

      .map(row => row[1])

    )];

  models.forEach(model => {

    const option =
      document.createElement(
        "option"
      );

    option.value =
      model;

    option.textContent =
      model;

    modelSelect.appendChild(
      option
    );

  });

  document
    .getElementById("year")
    .innerHTML =
    '<option value="">Select Manufacturing Year</option>';

  modelSelect.addEventListener(
    "change",
    loadYears
  );

}

function loadYears(){

  const brand =
    document.getElementById(
      "brand"
    ).value;

  const model =
    document.getElementById(
      "model"
    ).value;

  const yearSelect =
    document.getElementById(
      "year"
    );

  yearSelect.innerHTML =
    '<option value="">Select Manufacturing Year</option>';

  const years =

    modelsData

    .slice(1)

    .filter(row =>

      row[0] === brand &&

      row[1] === model

    )

    .map(row => row[2]);

  years.forEach(year => {

    const option =
      document.createElement(
        "option"
      );

    option.value =
      year;

    option.textContent =
      year;

    yearSelect.appendChild(
      option
    );

  });

}

async function loadQuestions(){

  const response =
    await fetch(
      API_URL +
      "?action=questions"
    );

  questionsData =
    await response.json();

  renderQuestions();

}

function renderQuestions(){

  const container =
    document.getElementById(
      "dynamicQuestions"
    );

  container.innerHTML = "";

  const groupedQuestions = {};

  questionsData

    .slice(1)

    .forEach(row => {

      const question =
        row[0];

      const option =
        row[1];

      if(
        !groupedQuestions[
          question
        ]
      ){

        groupedQuestions[
          question
        ] = [];

      }

      groupedQuestions[
        question
      ].push(option);

    });

  Object.keys(
    groupedQuestions
  ).forEach(question => {

    const label =
      document.createElement(
        "label"
      );

    label.innerHTML =
      "<strong>" +
      question +
      "</strong>";

    const select =
      document.createElement(
        "select"
      );

    select.id =
      question.replace(
        /\s+/g,
        "_"
      );

    let html =
      '<option value="">Select ' +
      question +
      '</option>';

    groupedQuestions[
      question
    ].forEach(option => {

      html +=
'<option value="' +
option +
'">' +
option +
'</option>';

    });

    select.innerHTML =
      html;

    container.appendChild(
      label
    );

    container.appendChild(
      select
    );

  });

}


function getDeduction(
  question,
  selectedOption
){

  for(
    let i = 1;
    i < questionsData.length;
    i++
  ){

    if(

      questionsData[i][0] === question &&

      questionsData[i][1] === selectedOption

    ){

      return Number(
        questionsData[i][2]
      );

    }

  }

  return 0;

}

async function saveLead(data){

  try{

    await fetch(
      API_URL,
      {

        method:"POST",

        body:JSON.stringify(data)

      }
    );

  }catch(error){

    console.log(error);

  }

}

function getVehicleImage(model){

  const name =
    model.toLowerCase();

  if(
    name.includes("zeal")
  ){
    return "images/zeal.avif";
  }

  if(
    name.includes("S1 Pro Gen 2")
  ){
    return "images/olas1pro2ndgeneration.avif";
  }

  if(
    name.includes("primus")
  ){
    return "images/primus.jpg";
  }

  if(
    name.includes("nexus")
  ){
    return "images/nexus.jpg";
  }

  return "images/magnus.jpg";

}

async function calculateValue(){

  const name =
    document
    .getElementById("name")
    .value
    .trim();

  const phone =
    document
    .getElementById("phone")
    .value
    .trim();

  const email =
    document
    .getElementById("email")
    .value
    .trim();

  const brand =
    document
    .getElementById("brand")
    .value;

  const model =
    document
    .getElementById("model")
    .value;

  const year =
    document
    .getElementById("year")
    .value;

  if(

    !name ||

    !phone ||

    !email ||

    !brand ||

    !model ||

    !year

  ){

    alert(
      "Please complete all fields"
    );

    return;

  }

  if(
    !/^[0-9]{10}$/.test(phone)
  ){

    alert(
      "Enter valid 10 digit mobile number"
    );

    return;

  }

  let baseValue = 0;

  modelsData
    .slice(1)
    .forEach(row => {

      if(

        row[0] === brand &&

        row[1] === model &&

        String(row[2]) === String(year)

      ){

        baseValue =
          Number(row[3]);

      }

    });

  let totalDeduction = 0;

  let answers = {};

  let breakdownText = "";

  let breakdownHtml = "";

  questionsData
    .slice(1)
    .forEach(row => {

      const question =
        row[0];

      const option =
        row[1];

      const deduction =
        Number(row[2]);

      const fieldId =
        question.replace(
          /\s+/g,
          "_"
        );

      const selectedValue =
        document
        .getElementById(fieldId)
        ?.value || "";

      if(
        selectedValue === option
      ){

        totalDeduction +=
          deduction;

        answers[
          question
        ] =
          selectedValue;

        breakdownText +=
          question +
          ": " +
          selectedValue +
          " (-Rs. " +
          deduction.toLocaleString() +
          ")\n";

    breakdownHtml += `
<div class="row">

  <span>
    ${question}
  </span>

  <span class="negative">
    -Rs. ${deduction.toLocaleString()}
  </span>

</div>
`;

      }

    });

  const finalValue =
    Math.max(
      baseValue -
      totalDeduction,
      0
    );

  const percentage =
    Math.round(
      (
        finalValue /
        baseValue
      ) * 100
    );

  const timestamp =
    new Date()
    .toLocaleString();

  const vehicleImage =
    getVehicleImage(
      model
    );

  reportData = {

    name,
    phone,
    email,

    brand,
    model,
    year,

    answers,

    breakdown:
      breakdownText,

    baseValue,

    deduction:
      totalDeduction,

    finalValue,

    percentage,

    timestamp,

    vehicleImage

  };

  await saveLead({

    name,
    phone,
    email,

    brand,
    model,
    year,

    answers,

    breakdown:
      breakdownText,

    finalValue,

    percentage

  });

  buildReport(

    reportData,

    breakdownHtml

  );

}

function buildReport(
  report,
  breakdownHtml
){

  const whatsappMessage = `
Hi Rewired,

I evaluated my EV.

Brand: ${report.brand}

Model: ${report.model}

Year: ${report.year}

Estimated Value:
Rs. ${report.finalValue.toLocaleString()}

Please contact me.
`;

  document
    .getElementById("result")
    .innerHTML =

  `
  <div class="result-card">

    <div class="report-top">

      <img
        src="images/rewired-logo.png"
        class="report-logo"
      >

      <div class="percent-box">

        ${report.percentage}%

        <span>
          Recovery Rate
        </span>

      </div>

    </div>

    <div class="customer-box">

      <h3>
        Customer Details
      </h3>

      <p>
        <strong>Name:</strong>
        ${report.name}
      </p>

      <p>
        <strong>Phone:</strong>
        ${report.phone}
      </p>

      <p>
        <strong>Email:</strong>
        ${report.email}
      </p>

    </div>

    <div class="vehicle-section">

      <div>

        <div class="label">
          ESTIMATED RECOVERY PAYOUT
        </div>

        <div class="big-price">
          Rs. ${report.finalValue.toLocaleString()}
        </div>

        <div class="vehicle-info">
          ${report.brand}
          ${report.model}
          (${report.year})
        </div>

      </div>

      <div class="vehicle-image">

        <img
          src="${report.vehicleImage}"
        >

      </div>

    </div>

    <div class="progress-wrapper">

      <div class="progress-bar">

        <div
          class="progress-fill"
          style="width:${report.percentage}%"
        >
        </div>

      </div>

    </div>

    <div class="breakdown">

      <div class="row">

        <span>
          Base Value
        </span>

        <span class="positive">
          Rs. ${report.baseValue.toLocaleString()}
        </span>

      </div>

      ${breakdownHtml}

      <hr>

      <div class="row total">

        <span>
          Total Deductions
        </span>

        <span>
          -Rs. ${report.deduction.toLocaleString()}
        </span>

      </div>

      <div class="row payout">

        <span>
          Final Payout
        </span>

        <span>
          Rs. ${report.finalValue.toLocaleString()}
        </span>

      </div>

    </div>

    <div class="disclaimer">

      Disclaimer:
      Final valuation is subject to physical inspection by Rewired technicians.

    </div>

    <div class="timestamp">

      Generated:
      ${report.timestamp}

    </div>

    <div class="action-buttons">

      <button
        class="pdf-btn"
        onclick="downloadPDF()"
      >

        Download PDF

      </button>

      <a
        class="whatsapp-btn"
        href="https://wa.me/919508519572?text=${encodeURIComponent(whatsappMessage)}"
        target="_blank"
      >

        Get Offer On WhatsApp

      </a>

    </div>

  </div>
  `;

}

function downloadPDF(){

  const { jsPDF } =
    window.jspdf;

  const pdf =
    new jsPDF();

  pdf.setFillColor(
    255,
    212,
    0
  );

  pdf.rect(
    0,
    0,
    210,
    25,
    "F"
  );

  pdf.setFontSize(18);

  pdf.setTextColor(
    0,
    0,
    0
  );

  pdf.text(
    "REWIRED EV VALUATION REPORT",
    15,
    15
  );

  pdf.setFontSize(12);

  pdf.text(
    `Customer: ${reportData.name}`,
    15,
    40
  );

  pdf.text(
    `Phone: ${reportData.phone}`,
    15,
    50
  );

  pdf.text(
    `Email: ${reportData.email}`,
    15,
    60
  );

  pdf.text(
    `Brand: ${reportData.brand}`,
    15,
    80
  );

  pdf.text(
    `Model: ${reportData.model}`,
    15,
    90
  );

  pdf.text(
    `Year: ${reportData.year}`,
    15,
    100
  );

  pdf.text(
    `Base Value: Rs. ${reportData.baseValue.toLocaleString()}`,
    15,
    120
  );

  pdf.text(
    `Total Deduction: Rs. ${reportData.deduction.toLocaleString()}`,
    15,
    130
  );

  pdf.text(
    `Recovery Rate: ${reportData.percentage}%`,
    15,
    140
  );

  pdf.setFontSize(18);

  pdf.setTextColor(
    255,
    140,
    0
  );

  pdf.text(
    `Final Value: Rs. ${reportData.finalValue.toLocaleString()}`,
    15,
    170
  );

  pdf.setFontSize(10);

  pdf.setTextColor(
    100,
    100,
    100
  );

  pdf.text(
    "Final valuation is subject to physical inspection by Rewired technicians.",
    15,
    230
  );

  pdf.text(
    reportData.timestamp,
    15,
    245
  );

  pdf.save(
    `Rewired-${reportData.model}-Valuation.pdf`
  );

}

