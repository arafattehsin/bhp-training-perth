# Sources for use when an MCP connection is unavailable

Use the section for the connection you could not use. Cite it as a supplied copy in decision.md.

## GitHub issue 1

[The tablet says my inspection photo is saved before the upload finishes](https://github.com/arafattehsin/inspection-photo-workshop/issues/1)

During an inspection I took a photo of the damaged guard on conveyor CV-04 and attached it to the inspection report. The tablet displayed **Photo saved**, so I closed it and continued my rounds. At shift handover, my supervisor opened the report and the photo was missing.

I tried the training replay. After the first part of the photo reached the service, the same message appeared. I could still select **Show final response**. Please check when the tablet tells me it is safe to close the screen.

*Fictional technician report for the inspection photo workshop.*

[Supervisor’s comment](https://github.com/arafattehsin/inspection-photo-workshop/issues/1#issuecomment-7157653161)

**Supervisor’s clarification**

Please display **Still uploading. Keep this screen open.** while the service is waiting for more of the photo.

Once the service confirms it has saved the whole photo, please display **Photo saved. You can close this screen.** Use the same message for a newly saved photo and for an existing photo that has been updated.

At handover, I will check the tablet after the first part and again after the final response.

## Microsoft Learn

Microsoft Graph documents uploads in parts. In example 2, a service response with `202 Accepted` and `nextExpectedRanges` tells the app which bytes still need to arrive. In example 3, with automatic completion, the final response is either `201 Created` or `200 OK` and contains a drive item for the completed file. This is a summary of the article. [Create an upload session, examples 2 and 3](https://learn.microsoft.com/en-us/graph/api/driveitem-createuploadsession?view=graph-rest-1.0#example-2-upload-a-portion-of-a-file)
