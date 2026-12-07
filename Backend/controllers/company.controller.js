import mongoose from "mongoose";
import Company from "../models/company_model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function companyFields(body, partial = false) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new ApiError(400, "A company object is required");
    }

    const fields = {};
    if (!partial || Object.hasOwn(body, "company_name")) {
        if (typeof body.company_name !== "string" || !body.company_name.trim()) {
            throw new ApiError(400, "Company name is required");
        }
        if (body.company_name.trim().length > 150) {
            throw new ApiError(400, "Company name must not exceed 150 characters");
        }
        fields.company_name = body.company_name.trim();
    }

    if (Object.hasOwn(body, "note")) {
        if (typeof body.note !== "string" || body.note.trim().length > 1000) {
            throw new ApiError(400, "Note must be text of no more than 1000 characters");
        }
        fields.note = body.note.trim();
    }

    if (partial && !Object.keys(fields).length) {
        throw new ApiError(400, "Provide company_name or note to update");
    }
    return fields;
}

export const getCompanies = asyncHandler(async (req, res) => {
    const companies = await Company.find().sort({ createdAt: -1 });
    res.json({ success: true, count: companies.length, companies });
});

export const getCompanyById = asyncHandler(async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) throw new ApiError(400, "A valid company ID is required");
    const company = await Company.findById(req.params.id);
    if (!company) throw new ApiError(404, "Company not found");
    res.json({ success: true, company });
});

export const createCompany = asyncHandler(async (req, res) => {
    const company = await Company.create(companyFields(req.body));
    res.status(201).json({ success: true, message: "Company created successfully", company });
});

export const updateCompany = asyncHandler(async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) throw new ApiError(400, "A valid company ID is required");
    const company = await Company.findByIdAndUpdate(
        req.params.id,
        { $set: companyFields(req.body, true) },
        { new: true, runValidators: true },
    );
    if (!company) throw new ApiError(404, "Company not found");
    res.json({ success: true, message: "Company updated successfully", company });
});

export const deleteCompany = asyncHandler(async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) throw new ApiError(400, "A valid company ID is required");
    const company = await Company.findByIdAndDelete(req.params.id);
    if (!company) throw new ApiError(404, "Company not found");
    res.json({ success: true, message: "Company deleted successfully" });
});
