import { Request, Response } from "express";
import { eventService } from "./events.service";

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

const createEvent = async (req: Request, res: Response) => {
  try {
    const organizer_id = req.user!.id; // TODO: Replace with authenticated user ID

    const result = await eventService.createEventIntoDB(req.body, organizer_id);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
    });
  }
};

const getAllEvents = async(req: Request, res: Response)=>{
    try {
        const result = await eventService.getAllEventsIntoDB();
        res.status(200).json({
          success: true,
          message: "Events Retrived Successfully",
          data: result.rows,
        });
    } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });  
}
}

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const {id} = req.params;
    const result = await eventService.getSingleEventFromDB(id as string);

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "Event not found..",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Events Retrived Successfully",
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

const updateEvents = async(req: Request, res: Response)=>{
    try {
      const { id } = req.params;
      const organizer_id = req.user!.id;

      const event = await eventService.getSingleEventFromDB(id as string);

      if (event.rowCount === 0) {
        res.status(404).json({
          success: false,
          message: "Event not found",
        });
        return;
      }

      if (event.rows[0].organizer_id !== organizer_id) {
        res.status(403).json({
          success: false,
          message: "Forbidden Access",
        });
        return;
      }


      const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price,
      } = req.body;

      if (
        title == null &&
        description == null &&
        category == null &&
        date == null &&
        location == null &&
        total_seats == null &&
        price == null
      ) {
        res.status(400).json({
          success: false,
          message: "At least one updatable field is required",
        });
        return;
      }

      const result = await eventService.updateEventIntoDB(
        req.body,
        id as string,
      );
      if (result.rowCount === 0) {
        res.status(404).json({
          success: false,
          message: "Event not found",
        });
        return;
      }
      res.status(200).json({
        success: true,
        message: "Event updated successfully",
        data: result.rows[0],
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error?.message,
        error: error,
      });
    }
}

const deleteEvent = async(req: Request, res: Response)=>{
    try {
        const {id} = req.params;
        const organizer_id = req.user!.id;

        const event = await eventService.getSingleEventFromDB(id as string);

        if (event.rowCount === 0) {
          res.status(404).json({
            success: false,
            message: "Event not found",
          });
          return;
        }

        if (event.rows[0].organizer_id !== organizer_id) {
          res.status(403).json({
            success: false,
            message: "Forbidden Access",
          });
          return;
        }

        const result = await eventService.deleteEventFromDB(id as string);

        if (result.rowCount === 0) {
          res.status(404).json({
            success: false,
            message: "Event not found",
          });
          return;
        }

        res.status(200).json({
          success: true,
          message: "Event Deleted Successfully..",
        });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error?.message,
        error: error,
      });
    }
}

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvents,
  deleteEvent,
};