const inputs = { a: false, b: false };

function updateLogic() {
  const outputs = {
    and: inputs.a && inputs.b,
    or: inputs.a || inputs.b,
    not: !inputs.a,
  };

  for (const [name, value] of Object.entries(inputs)) {
    const button = document.querySelector(`[data-input="${name}"]`);
    button.setAttribute("aria-pressed", String(value));
    button.querySelector("[data-input-value]").textContent = Number(value);
  }

  for (const [name, value] of Object.entries(outputs)) {
    const output = document.querySelector(`[data-output="${name}"]`);
    output.textContent = Number(value);
    output.classList.toggle("is-high", value);
  }
}

document.querySelectorAll("[data-input]").forEach((button) => {
  button.addEventListener("click", () => {
    const name = button.dataset.input;
    inputs[name] = !inputs[name];
    updateLogic();
  });
});
