"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function UserForm() {
  const router = useRouter();
  const [formData, setFormData] = useState<UserFormData>({
    email: "",
    name: "",
    password: "",
  });
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const value = e.target.value;
    const name = e.target.name;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  interface UserFormData {
    email: string;
    name: string;
    password: string;
  }

  interface ApiErrorResponse {
    message?: string;
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("Processing....");
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        body: JSON.stringify(formData),
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const data: ApiErrorResponse = await response.json();
        setErrorMessage(data.message || "Registration Failed!");
      } else {
        setErrorMessage("");
        router.refresh();
        router.push("/");
      }
    } catch (error) {
      console.error("Registration error: ", error);
      setErrorMessage("An unexpected error occurred.");
    }
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        method="post"
        className="flex flex-col gap-3 w-1/2"
      >
        <h1>Create new user</h1>
        <label>Full Name</label>
        <input
          id="name"
          name="name"
          type="text"
          onChange={handleChange}
          required
          value={formData.name}
          className="m-2 bg-slate-400 rounded"
        ></input>
        <label>Email</label>
        <input
          id="email"
          name="email"
          type="text"
          onChange={handleChange}
          required
          value={formData.email}
          className="m-2 bg-slate-400 rounded"
        ></input>
        <label>Password</label>
        <input
          id="password"
          name="password"
          type="password"
          onChange={handleChange}
          required
          value={formData.password}
          className="m-2 bg-slate-400 rounded"
        ></input>
        <input
          type="submit"
          value="Create User"
          className="bg-blue-300 hover:bg-blue-100"
        />
      </form>
      <p className="text-red-500">{errorMessage}</p>
    </>
  );
}
