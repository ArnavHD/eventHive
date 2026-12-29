import { Request, Response } from "express";
import { userService } from "./user.service";

const createUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body ?? {};
    if (role !== undefined && role !== "attendee" && role !== "organizer") {
      res.status(400).json({
        success: false,
        message: "Invalid role",
      });
      return;
    }

    const result = await userService.createUserIntoDB(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    if (error.code === "23505") {
      res.status(409).json({
        success: false,
        message: "Email already exists",
      });
      return;
    }

    console.log(error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const getAllUsers = async (req: Request, res: Response) => {
    // console.log("From controller", req.user);
  try {
    const result = await userService.getAllUsersFromDB();
    // console.log(result);
    res.status(200).json({
      success: true,
      message: "Users Retrived Successfully!!",
      data: result.rows,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const getSingleUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await userService.getSingleUserFromDB(id as string);
    // console.log(result);

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "User not found..",
      });
      return;
    }
    res.status(200).json({
      success: true,
      message: "User Retrived Successfully!!",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await userService.getSingleUserFromDB(id as string);
    if (user.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    if (user.rows[0].id !== req.user!.id) {
      res.status(403).json({
        success: false,
        message: "Forbidden Access",
      });
      return;
    }


    const result = await userService.updateUserFromDB(req.body, id as string);

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "User not found..",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "User Updated Successfully!!",
      data: result.rows[0],
    });
  } catch (error: any) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await userService.getSingleUserFromDB(id as string);
    if (user.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    if (user.rows[0].id !== req.user!.id) {
      res.status(403).json({
        success: false,
        message: "Forbidden Access",
      });
      return;
    }

    const result = await userService.deleteUserFromDB(id as string);
    
    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "User not found..",
      });
      return;
    }
    res.status(200).json({
      success: true,
      message: "User Deleted Successfully..",
    });
  } catch (error: any) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const userController = {
    createUser,
    getAllUsers,
    getSingleUser,
    updateUser,
    deleteUser,
}