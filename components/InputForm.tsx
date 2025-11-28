"use client";

import { useState, useCallback } from "react";
import type { UserProfile } from "@/lib/types";
import { validateProfile, getDefaultProfile } from "@/lib/urlEncoder";

interface InputFormProps {
  onSubmit: (profile: UserProfile) => void;
  initialProfile?: Partial<UserProfile>;
}

interface FormErrors {
  age?: string;
  state?: string;
  housing?: string;
  vehicle?: string;
  employment?: string;
  maritalStatus?: string;
  children?: string;
  licensedProfession?: string;
}

const STATES = [
  { value: "alabama", label: "Alabama" },
  { value: "alaska", label: "Alaska" },
  { value: "arizona", label: "Arizona" },
  { value: "arkansas", label: "Arkansas" },
  { value: "california", label: "California" },
  { value: "colorado", label: "Colorado" },
  { value: "connecticut", label: "Connecticut" },
  { value: "delaware", label: "Delaware" },
  { value: "florida", label: "Florida" },
  { value: "georgia", label: "Georgia" },
  { value: "hawaii", label: "Hawaii" },
  { value: "idaho", label: "Idaho" },
  { value: "illinois", label: "Illinois" },
  { value: "indiana", label: "Indiana" },
  { value: "iowa", label: "Iowa" },
  { value: "kansas", label: "Kansas" },
  { value: "kentucky", label: "Kentucky" },
  { value: "louisiana", label: "Louisiana" },
  { value: "maine", label: "Maine" },
  { value: "maryland", label: "Maryland" },
  { value: "massachusetts", label: "Massachusetts" },
  { value: "michigan", label: "Michigan" },
  { value: "minnesota", label: "Minnesota" },
  { value: "mississippi", label: "Mississippi" },
  { value: "missouri", label: "Missouri" },
  { value: "montana", label: "Montana" },
  { value: "nebraska", label: "Nebraska" },
  { value: "nevada", label: "Nevada" },
  { value: "new-hampshire", label: "New Hampshire" },
  { value: "new-jersey", label: "New Jersey" },
  { value: "new-mexico", label: "New Mexico" },
  { value: "new-york", label: "New York" },
  { value: "north-carolina", label: "North Carolina" },
  { value: "north-dakota", label: "North Dakota" },
  { value: "ohio", label: "Ohio" },
  { value: "oklahoma", label: "Oklahoma" },
  { value: "oregon", label: "Oregon" },
  { value: "pennsylvania", label: "Pennsylvania" },
  { value: "rhode-island", label: "Rhode Island" },
  { value: "south-carolina", label: "South Carolina" },
  { value: "south-dakota", label: "South Dakota" },
  { value: "tennessee", label: "Tennessee" },
  { value: "texas", label: "Texas" },
  { value: "utah", label: "Utah" },
  { value: "vermont", label: "Vermont" },
  { value: "virginia", label: "Virginia" },
  { value: "washington", label: "Washington" },
  { value: "west-virginia", label: "West Virginia" },
  { value: "wisconsin", label: "Wisconsin" },
  { value: "wyoming", label: "Wyoming" },
] as const;

const HOUSING_OPTIONS = [
  { value: "own", label: "Own" },
  { value: "rent", label: "Rent" },
] as const;

const EMPLOYMENT_OPTIONS = [
  { value: "employed", label: "Employed" },
  { value: "self-employed", label: "Self-Employed" },
  { value: "retired", label: "Retired" },
] as const;

const MARITAL_STATUS_OPTIONS = [
  { value: "single", label: "Single" },
  { value: "married", label: "Married" },
  { value: "divorced", label: "Divorced" },
] as const;

export default function InputForm({ onSubmit, initialProfile }: InputFormProps) {
  const defaults = getDefaultProfile();

  const [formData, setFormData] = useState({
    age: initialProfile?.age ?? defaults.age,
    state: initialProfile?.state ?? defaults.state,
    housing: initialProfile?.housing ?? defaults.housing,
    vehicle: initialProfile?.vehicle ?? defaults.vehicle,
    employment: initialProfile?.employment ?? defaults.employment,
    maritalStatus: initialProfile?.maritalStatus ?? defaults.maritalStatus,
    children: initialProfile?.children ?? defaults.children,
    licensedProfession: initialProfile?.licensedProfession ?? "",
    // Tier 1 attributes
    dogs: initialProfile?.pets?.dogs ?? defaults.pets.dogs,
    cats: initialProfile?.pets?.cats ?? defaults.pets.cats,
    firearms: initialProfile?.firearms ?? defaults.firearms,
    huntingFishing: initialProfile?.huntingFishing ?? defaults.huntingFishing,
    boat: initialProfile?.boat ?? defaults.boat,
    businessOwner: initialProfile?.businessOwner ?? defaults.businessOwner,
    veteranStatus: initialProfile?.veteranStatus ?? defaults.veteranStatus,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const validateField = useCallback(
    (name: string, value: string | number | boolean): string | undefined => {
      switch (name) {
        case "age":
          const age = typeof value === "number" ? value : parseInt(value as string, 10);
          if (isNaN(age) || age < 18 || age > 80) {
            return "Age must be between 18 and 80";
          }
          break;
        case "children":
          const children = typeof value === "number" ? value : parseInt(value as string, 10);
          if (isNaN(children) || children < 0 || children > 10) {
            return "Number of children must be between 0 and 10";
          }
          break;
      }
      return undefined;
    },
    []
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value, type } = e.target;
      let newValue: string | number | boolean = value;

      if (type === "checkbox") {
        newValue = (e.target as HTMLInputElement).checked;
      } else if (type === "number") {
        newValue = parseInt(value, 10) || 0;
      }

      setFormData((prev) => ({ ...prev, [name]: newValue }));

      if (touched[name]) {
        const error = validateField(name, newValue);
        setErrors((prev) => ({ ...prev, [name]: error }));
      }
    },
    [touched, validateField]
  );

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setTouched((prev) => ({ ...prev, [name]: true }));
      const error = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    },
    [validateField]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      const profile: UserProfile = {
        age: formData.age,
        lifeExpectancy: 78, // Default
        state: formData.state as UserProfile["state"],
        housing: formData.housing as UserProfile["housing"],
        vehicle: formData.vehicle,
        employment: formData.employment as UserProfile["employment"],
        maritalStatus: formData.maritalStatus as UserProfile["maritalStatus"],
        children: formData.children,
        licensedProfession: formData.licensedProfession || null,
        // Tier 1 attributes
        pets: { dogs: formData.dogs, cats: formData.cats },
        firearms: formData.firearms,
        huntingFishing: formData.huntingFishing,
        boat: formData.boat,
        businessOwner: formData.businessOwner,
        veteranStatus: formData.veteranStatus,
      };

      const validation = validateProfile(profile);
      if (!validation.valid) {
        const newErrors: FormErrors = {};
        validation.errors.forEach((error) => {
          if (error.toLowerCase().includes("age")) newErrors.age = error;
        });
        setErrors(newErrors);
        return;
      }

      onSubmit(profile);
    },
    [formData, onSubmit]
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Age */}
      <div>
        <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-1">
          Your Age
        </label>
        <input
          type="number"
          id="age"
          name="age"
          min={18}
          max={80}
          value={formData.age}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
            errors.age ? "border-red-500" : "border-gray-300"
          }`}
          aria-describedby={errors.age ? "age-error" : undefined}
          aria-invalid={!!errors.age}
        />
        {errors.age && (
          <p id="age-error" className="mt-1 text-sm text-red-600" role="alert">
            {errors.age}
          </p>
        )}
      </div>

      {/* State */}
      <div>
        <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
          State
        </label>
        <select
          id="state"
          name="state"
          value={formData.state}
          onChange={handleChange}
          onBlur={handleBlur}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {STATES.map((state) => (
            <option key={state.value} value={state.value}>
              {state.label}
            </option>
          ))}
        </select>
      </div>

      {/* Housing */}
      <fieldset>
        <legend className="block text-sm font-medium text-gray-700 mb-2">
          Housing Status
        </legend>
        <div className="flex gap-4">
          {HOUSING_OPTIONS.map((option) => (
            <label
              key={option.value}
              className={`flex-1 flex items-center justify-center px-4 py-3 border rounded-lg cursor-pointer transition-colors ${
                formData.housing === option.value
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-300 hover:bg-gray-50"
              }`}
            >
              <input
                type="radio"
                name="housing"
                value={option.value}
                checked={formData.housing === option.value}
                onChange={handleChange}
                className="sr-only"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Vehicle */}
      <div className="flex items-center justify-between p-4 border border-gray-300 rounded-lg">
        <span className="text-sm font-medium text-gray-700">Own a Vehicle?</span>
        <button
          type="button"
          role="switch"
          aria-checked={formData.vehicle}
          onClick={() =>
            setFormData((prev) => ({ ...prev, vehicle: !prev.vehicle }))
          }
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            formData.vehicle ? "bg-blue-600" : "bg-gray-300"
          }`}
        >
          <span className="sr-only">Own a vehicle</span>
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              formData.vehicle ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      {/* Employment */}
      <fieldset>
        <legend className="block text-sm font-medium text-gray-700 mb-2">
          Employment Status
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {EMPLOYMENT_OPTIONS.map((option) => (
            <label
              key={option.value}
              className={`flex items-center justify-center px-3 py-2 border rounded-lg cursor-pointer transition-colors text-sm ${
                formData.employment === option.value
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-300 hover:bg-gray-50"
              }`}
            >
              <input
                type="radio"
                name="employment"
                value={option.value}
                checked={formData.employment === option.value}
                onChange={handleChange}
                className="sr-only"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Marital Status */}
      <fieldset>
        <legend className="block text-sm font-medium text-gray-700 mb-2">
          Marital Status
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {MARITAL_STATUS_OPTIONS.map((option) => (
            <label
              key={option.value}
              className={`flex items-center justify-center px-3 py-2 border rounded-lg cursor-pointer transition-colors text-sm ${
                formData.maritalStatus === option.value
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-300 hover:bg-gray-50"
              }`}
            >
              <input
                type="radio"
                name="maritalStatus"
                value={option.value}
                checked={formData.maritalStatus === option.value}
                onChange={handleChange}
                className="sr-only"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Children */}
      <div>
        <label htmlFor="children" className="block text-sm font-medium text-gray-700 mb-1">
          Number of Children
        </label>
        <input
          type="number"
          id="children"
          name="children"
          min={0}
          max={10}
          value={formData.children}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
            errors.children ? "border-red-500" : "border-gray-300"
          }`}
          aria-describedby={errors.children ? "children-error" : undefined}
          aria-invalid={!!errors.children}
        />
        {errors.children && (
          <p id="children-error" className="mt-1 text-sm text-red-600" role="alert">
            {errors.children}
          </p>
        )}
      </div>

      {/* Licensed Profession (Optional) */}
      <div>
        <label
          htmlFor="licensedProfession"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Licensed Profession <span className="text-gray-400">(optional)</span>
        </label>
        <input
          type="text"
          id="licensedProfession"
          name="licensedProfession"
          value={formData.licensedProfession}
          onChange={handleChange}
          placeholder="e.g., Nurse, Lawyer, Real Estate Agent"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <p className="mt-1 text-xs text-gray-500">
          Enter if you hold a state-licensed profession
        </p>
      </div>

      {/* Tier 1 Attributes Section */}
      <div className="border-t border-gray-200 pt-6 mt-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Attributes</h3>

        {/* Pets */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Pets
          </label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="dogs" className="block text-xs text-gray-500 mb-1">
                Dogs
              </label>
              <input
                type="number"
                id="dogs"
                name="dogs"
                min={0}
                max={10}
                value={formData.dogs}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label htmlFor="cats" className="block text-xs text-gray-500 mb-1">
                Cats
              </label>
              <input
                type="number"
                id="cats"
                name="cats"
                min={0}
                max={10}
                value={formData.cats}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Dogs may require licensing in most states
          </p>
        </div>

        {/* Toggle Options Grid */}
        <div className="space-y-3">
          {/* Firearms */}
          <div className="flex items-center justify-between p-4 border border-gray-300 rounded-lg">
            <div>
              <span className="text-sm font-medium text-gray-700">Own Firearms?</span>
              <p className="text-xs text-gray-500">Some states require permits/registration</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.firearms}
              onClick={() =>
                setFormData((prev) => ({ ...prev, firearms: !prev.firearms }))
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                formData.firearms ? "bg-blue-600" : "bg-gray-300"
              }`}
            >
              <span className="sr-only">Own firearms</span>
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  formData.firearms ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* Hunting/Fishing */}
          <div className="flex items-center justify-between p-4 border border-gray-300 rounded-lg">
            <div>
              <span className="text-sm font-medium text-gray-700">Hunt or Fish?</span>
              <p className="text-xs text-gray-500">Requires annual state license</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.huntingFishing}
              onClick={() =>
                setFormData((prev) => ({ ...prev, huntingFishing: !prev.huntingFishing }))
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                formData.huntingFishing ? "bg-blue-600" : "bg-gray-300"
              }`}
            >
              <span className="sr-only">Hunt or fish</span>
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  formData.huntingFishing ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* Boat */}
          <div className="flex items-center justify-between p-4 border border-gray-300 rounded-lg">
            <div>
              <span className="text-sm font-medium text-gray-700">Own a Boat?</span>
              <p className="text-xs text-gray-500">Requires registration and titling</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.boat}
              onClick={() =>
                setFormData((prev) => ({ ...prev, boat: !prev.boat }))
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                formData.boat ? "bg-blue-600" : "bg-gray-300"
              }`}
            >
              <span className="sr-only">Own a boat</span>
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  formData.boat ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* Business Owner */}
          <div className="flex items-center justify-between p-4 border border-gray-300 rounded-lg">
            <div>
              <span className="text-sm font-medium text-gray-700">Business Owner?</span>
              <p className="text-xs text-gray-500">Quarterly taxes and annual reports</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.businessOwner}
              onClick={() =>
                setFormData((prev) => ({ ...prev, businessOwner: !prev.businessOwner }))
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                formData.businessOwner ? "bg-blue-600" : "bg-gray-300"
              }`}
            >
              <span className="sr-only">Business owner</span>
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  formData.businessOwner ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* Veteran Status */}
          <div className="flex items-center justify-between p-4 border border-gray-300 rounded-lg">
            <div>
              <span className="text-sm font-medium text-gray-700">Military Veteran?</span>
              <p className="text-xs text-gray-500">VA benefits require periodic verification</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.veteranStatus}
              onClick={() =>
                setFormData((prev) => ({ ...prev, veteranStatus: !prev.veteranStatus }))
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                formData.veteranStatus ? "bg-blue-600" : "bg-gray-300"
              }`}
            >
              <span className="sr-only">Military veteran</span>
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  formData.veteranStatus ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        Run My Simulation
      </button>
    </form>
  );
}
