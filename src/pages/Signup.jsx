import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../features/auth/authService";

const sleep = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (
      !formData.firstName ||
      !formData.lastName ||
      !formData.email ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      return "All fields are required.";
    }

    if (formData.password.length < 8) {
      return "Password must contain at least 8 characters.";
    }

    if (formData.password !== formData.confirmPassword) {
      return "Passwords do not match.";
    }

    return "";
  };

const handleSubmit = async (event) => {
  event.preventDefault();

  console.log("STEP 1: FORM SUBMITTED");

  setError("");
  setSuccess("");

  // await sleep(10000);

  console.log("STEP 2: STARTING VALIDATION");

  const validationError = validateForm();

  if (validationError) {
    console.log("VALIDATION FAILED:", validationError);

    setError(validationError);

    return;
  }

  setSuccess("Validation successful...");

  console.log("STEP 3: VALIDATION PASSED");

  // await sleep(10000);

  try {
    setLoading(true);

    console.log("STEP 4: PREPARING USER DATA");

    const newUser = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      role: "USER",
      status: "ACTIVE",
      currency: "INR",
      createdAt: new Date().toISOString(),
    };

    console.log("USER DATA:", newUser);

    setSuccess("Preparing account creation...");

    // await sleep(10000);

    console.log("STEP 5: CALLING signupUser()");

    setSuccess("Connecting to API...");
    
    // await sleep(10000);

    const createdUser = await signupUser(newUser);

    console.log("STEP 6: API SUCCESS");
    console.log("CREATED USER:", createdUser);

    // await sleep(10000);
    setSuccess(
      "Account created successfully. Redirecting to login in 10sec..."
    );

    await sleep(10000);

    console.log("STEP 7: NAVIGATING TO LOGIN");

    navigate("/login", {
      replace: true,
    });

  } catch (error) {
    console.error("STEP ERROR:", error);

    setError(
      error.message || "Unable to create account."
    );

  } finally {
    setLoading(false);

    console.log("STEP 8: FINALLY EXECUTED");
  }
};
  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-emerald-400">
            WealthTrack
          </h1>

          <p className="mt-2 text-slate-400">
            Start your journey towards financial freedom.
          </p>
        </div>

        <h2 className="mb-6 text-xl font-semibold">
          Create Account
        </h2>

        {error && (
          <div className="mb-4 rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg border border-emerald-800 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-300">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                First Name
              </label>

              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="First name"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Last Name
              </label>

              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Last name"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-emerald-400"
              />
            </div>

          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Email
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Password
            </label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Confirm Password
            </label>

            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Repeat your password"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-emerald-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{" "}

          <Link
            to="/login"
            className="font-medium text-emerald-400 hover:text-emerald-300"
          >
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Signup;