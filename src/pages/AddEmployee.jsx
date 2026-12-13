import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { addEmployee } from "../features/employees/employeeThunks.js";
import { clearAddStatus } from "../features/employees/employeeSlice.js";

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  age: "",
  gender: "",
  phone: "",
  department: "",
};

function validate(values) {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = "First name is required.";
  if (!values.lastName.trim()) errors.lastName = "Last name is required.";
  const email = values.email.trim();
  if (!email) errors.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email address.";
  if (values.age === "") errors.age = "Age is required.";
  else if (
    !Number.isInteger(Number(values.age)) ||
    Number(values.age) < 1 ||
    Number(values.age) > 120
  ) {
    errors.age = "Enter a valid age between 1 and 120.";
  }
  if (!values.gender) errors.gender = "Select a gender.";
  if (!values.phone.trim()) errors.phone = "Phone number is required.";
  if (!values.department.trim()) errors.department = "Department is required.";
  return errors;
}

export default function AddEmployee() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { addStatus, addError } = useSelector((state) => state.employees);
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const activeAddRequest = useRef(null);

  useEffect(() => {
    dispatch(clearAddStatus());
  }, [dispatch]);

  useEffect(() => () => activeAddRequest.current?.abort(), []);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (submitted) {
      setErrors((current) => ({
        ...current,
        [name]: validate({ ...values, [name]: value })[name],
      }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const request = dispatch(
      addEmployee({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        age: Number(values.age),
        gender: values.gender.toLowerCase(),
        phone: values.phone.trim(),
        company: { department: values.department.trim() },
      }),
    );
    activeAddRequest.current = request;

    try {
      await request.unwrap();
      setValues(emptyForm);
      setErrors({});
      setSubmitted(false);
      navigate("/employees", {
        state: { successMessage: "Employee added successfully." },
      });
    } catch {
      // The request error is rendered from Redux state.
    } finally {
      if (activeAddRequest.current === request) {
        activeAddRequest.current = null;
      }
    }
  }

  function resetForm() {
    if (
      Object.values(values).some(Boolean) &&
      !window.confirm("Clear all entered employee details?")
    )
      return;
    setValues(emptyForm);
    setErrors({});
    setSubmitted(false);
    dispatch(clearAddStatus());
  }

  const isSubmitting = addStatus === "loading";

  return (
    <main className="page-content add-page">
      <div className="breadcrumb">
        <Link to="/employees">Employees</Link>
        <span>/</span>
        <span>Add employee</span>
      </div>
      <div className="page-heading add-heading">
        <div>
          <div className="eyebrow">PEOPLE OPERATIONS</div>
          <h1>Add an employee</h1>
          <p>Create a new employee profile for your directory.</p>
        </div>
      </div>

      <section className="form-card">
        <div className="form-card-heading">
          <div className="form-heading-icon">＋</div>
          <div>
            <h2>Employee details</h2>
            <p>
              Fields marked with <span className="required">*</span> are
              required.
            </p>
          </div>
        </div>

        {addStatus === "succeeded" && (
          <div className="alert alert-success" role="status">
            Employee added successfully. They’re now included in your directory.
          </div>
        )}
        {addStatus === "failed" && (
          <div className="alert alert-error" role="alert">
            {addError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="firstName">
                First name <span className="required">*</span>
              </label>
              <input
                id="firstName"
                name="firstName"
                value={values.firstName}
                onChange={updateField}
                placeholder="e.g. Alex"
                aria-invalid={Boolean(errors.firstName)}
                aria-describedby={
                  errors.firstName ? "firstName-error" : undefined
                }
              />
              {errors.firstName && (
                <span className="field-error" id="firstName-error">
                  {errors.firstName}
                </span>
              )}
            </div>
            <div className="form-field">
              <label htmlFor="lastName">
                Last name <span className="required">*</span>
              </label>
              <input
                id="lastName"
                name="lastName"
                value={values.lastName}
                onChange={updateField}
                placeholder="e.g. Morgan"
                aria-invalid={Boolean(errors.lastName)}
                aria-describedby={
                  errors.lastName ? "lastName-error" : undefined
                }
              />
              {errors.lastName && (
                <span className="field-error" id="lastName-error">
                  {errors.lastName}
                </span>
              )}
            </div>
            <div className="form-field">
              <label htmlFor="email">
                Email address <span className="required">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={values.email}
                onChange={updateField}
                placeholder="alex@company.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email && (
                <span className="field-error" id="email-error">
                  {errors.email}
                </span>
              )}
            </div>
            <div className="form-field">
              <label htmlFor="phone">
                Phone number <span className="required">*</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={values.phone}
                onChange={updateField}
                placeholder="+1 (555) 000-0000"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "phone-error" : undefined}
              />
              {errors.phone && (
                <span className="field-error" id="phone-error">
                  {errors.phone}
                </span>
              )}
            </div>
            <div className="form-field">
              <label htmlFor="age">
                Age <span className="required">*</span>
              </label>
              <input
                id="age"
                name="age"
                type="number"
                min="1"
                max="120"
                step="1"
                value={values.age}
                onChange={updateField}
                placeholder="e.g. 30"
                aria-invalid={Boolean(errors.age)}
                aria-describedby={errors.age ? "age-error" : undefined}
              />
              {errors.age && (
                <span className="field-error" id="age-error">
                  {errors.age}
                </span>
              )}
            </div>
            <div className="form-field">
              <label htmlFor="gender">
                Gender <span className="required">*</span>
              </label>
              <select
                id="gender"
                name="gender"
                value={values.gender}
                onChange={updateField}
                aria-invalid={Boolean(errors.gender)}
                aria-describedby={errors.gender ? "gender-error" : undefined}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              {errors.gender && (
                <span className="field-error" id="gender-error">
                  {errors.gender}
                </span>
              )}
            </div>
            <div className="form-field form-field-wide">
              <label htmlFor="department">
                Department <span className="required">*</span>
              </label>
              <input
                id="department"
                name="department"
                value={values.department}
                onChange={updateField}
                placeholder="e.g. Engineering"
                aria-invalid={Boolean(errors.department)}
                aria-describedby={
                  errors.department ? "department-error" : undefined
                }
              />
              {errors.department && (
                <span className="field-error" id="department-error">
                  {errors.department}
                </span>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="button button-quiet"
              onClick={resetForm}
              disabled={isSubmitting}
            >
              Clear form
            </button>
            <button
              type="submit"
              className="button button-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="button-spinner" /> Adding employee…
                </>
              ) : (
                "Add employee"
              )}
            </button>
          </div>
        </form>
      </section>
      <p className="form-footnote">
        Employee records are managed securely in your organization’s directory.
      </p>
    </main>
  );
}
