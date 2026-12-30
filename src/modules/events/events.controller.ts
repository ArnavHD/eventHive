import { NextFunction, Request, Response } from "express";
import { eventService } from "./events.service";
import AppError from "../../utils/AppError";

// const createEvent = async(req: Request, res: Response)=>{
//     try {

//         const result = await eventService.createEventIntoDB(req.body);
//         res.status(201).json({
//           success: true,
//           message: "Event created successfully",
//           data: result.rows[0],
//         }); 
        
//     }  catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: error?.message,
//       error: error,
//     });  
//     }
// }

// const createEvent = async (req: Request, res: Response) => {
//   try {
//     const organizer_id = req.user!.id; // TODO: Replace with authenticated user ID

//     const result = await eventService.createEventIntoDB(req.body, organizer_id);

//     res.status(201).json({
//       success: true,
//       message: "Event created successfully",
//       data: result.rows[0],
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: error?.message,
//     });
//   }
// };

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const organizer_id = req.user!.id;

    const { title, description, category, date, location, total_seats, price } =
      req.body ?? {};

    if (
      typeof title !== "string" ||
      title.trim() === "" ||
      typeof description !== "string" ||
      description.trim() === "" ||
      typeof category !== "string" ||
      category.trim() === "" ||
      typeof date !== "string" ||
      isNaN(Date.parse(date)) ||
      typeof location !== "string" ||
      location.trim() === "" ||
      location.length > 255 ||
      !Number.isInteger(total_seats) ||
      total_seats <= 0 ||
      total_seats > 2147483647 ||
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > 99999999.99
    ) {
      throw new AppError(400, "Validation Error");
    }

    const result = await eventService.createEventIntoDB(req.body, organizer_id);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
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

const getAllEvents = async(req: Request, res: Response, next: NextFunction)=>{
    try {
        const result = await eventService.getAllEventsIntoDB();
        res.status(200).json({
          success: true,
          message: "Events retrived successfully",
          data: result.rows,
        });
    } catch (error: any) {
      next(error);
}
}

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const {id} = req.params;
    const result = await eventService.getSingleEventFromDB(id as string);

    if (result.rowCount === 0) {
      throw new AppError(404, "Event not found");
    }

    res.status(200).json({
      success: true,
      message: "Events retrived successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// const updateEvent = async (req: Request, res: Response) => {
//   try {
//     const { id } = req.params;
//     const result = await eventService.updateEventIntoDB(id as string);

//     if (result.rowCount === 0) {
//       res.status(404).json({
//         success: false,
//         message: "Event not found..",
//       });
//       return;
//     }

//     res.status(200).json({
//       success: true,
//       message: "Events Retrived Successfully",
//       data: result.rows[0],
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: error?.message,
//       error: error,
//     });
//   }
// };

const updateEvents = async(req: Request, res: Response, next: NextFunction
)=>{
    try {
      const { id } = req.params;
      const organizer_id = req.user!.id;

      const event = await eventService.getSingleEventFromDB(id as string);

      if (event.rowCount === 0) {
        throw new AppError(404, "Event not found");
      }

      if (event.rows[0].organizer_id !== organizer_id) {
        throw new AppError(403, "Forbidden Access");
      }


      const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price,
      } = req.body ?? {};

      if (
        title == null &&
        description == null &&
        category == null &&
        date == null &&
        location == null &&
        total_seats == null &&
        price == null
      ) {
        throw new AppError(400, "At least one updatable field is required");
      }

      let tickets_sold = 0;

      if (total_seats !== undefined) {
        tickets_sold = await eventService.getConfirmedTicketsFromDB(id as string);

        if (total_seats < tickets_sold) {
           throw new AppError(400, "Total seats cannot be less than confirmed tickets sold",);
        }
      }

      const result = await eventService.updateEventIntoDB(
        req.body,
        id as string,
        tickets_sold,
      );
      if (result.rowCount === 0) {
        throw new AppError(404, "Event not found");
      }
      res.status(200).json({
        success: true,
        message: "Event updated successfully",
        data: result.rows[0],
      });
    } catch (error: any) {
      next(error)
    }
}

const deleteEvent = async(req: Request, res: Response, next: NextFunction)=>{
    try {
        const {id} = req.params;
        const organizer_id = req.user!.id;

        const event = await eventService.getSingleEventFromDB(id as string);

        if (event.rowCount === 0) {
          throw new AppError(404, "Event not found");
        }

        if (event.rows[0].organizer_id !== organizer_id) {
            throw new AppError(403, "Forbidden Access");
        }

        const tickets_sold = await eventService.getConfirmedTicketsFromDB(id as string);

        if (tickets_sold > 0) {
          throw new AppError(400, "Cannot delete event with confirmed bookings",);
        }

        const result = await eventService.deleteEventFromDB(id as string);

        if (result.rowCount === 0) {
          throw new AppError(404, "Event not found");
        }

        res.status(200).json({
          success: true,
          message: "Event Deleted Successfully..",
        });
    } catch (error: any) {
      next(error);
    }
}

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvents,
  deleteEvent,
};