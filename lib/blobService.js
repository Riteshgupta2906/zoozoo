import {
  BlobServiceClient,
  StorageSharedKeyCredential,
} from "@azure/storage-blob";
import logger from "./logger";

/*
 * This class is used to manage Azure Blob Storage.
 */
class BlobService {
  constructor() {
    this.blobServiceClient = null;
    this.containerClients = {};
    this.accountName = process.env.AZURE_ACCOUNT_NAME;
    this.accountKey = process.env.AZURE_ACCOUNT_KEY;
    this.connectionString = `DefaultEndpointsProtocol=https;AccountName=${this.accountName};AccountKey=${this.accountKey};EndpointSuffix=core.windows.net`;
    this.traceId = null; 
  }

  setTraceId(traceId) {
    this.traceId = traceId;
    logger.info("Trace ID set for Blob Service operations", { traceId });
    return this;
  }

  getBlobServiceClient() {
    if (!this.blobServiceClient) {
      if (!this.accountName || !this.accountKey) {
          const error = new Error("Azure Storage Credentials are Missing");
          logger.error(error.message, { traceId: this.traceId });
          throw error;
      }
      try {
        this.blobServiceClient = BlobServiceClient.fromConnectionString(
          this.connectionString
        );
        logger.info("Azure Blob Service Client Initialized", { traceId: this.traceId });
      } catch (error) {
        logger.error("Failed to Initialize Azure Blob Service Client", {
            error: error.message,
            stack: error.stack,
            traceId: this.traceId
        });
        throw error;
      }
    }
    return this.blobServiceClient;
  }

  getContainerClient(containerName) {
    if (!this.containerClients[containerName]) {
      const client =
        this.getBlobServiceClient().getContainerClient(containerName);
      this.containerClients[containerName] = client;
      logger.debug(`Container Client Created for ${containerName}`, { traceId: this.traceId });
    }
    return this.containerClients[containerName];
  }

  getBlockBlobClient(containerName, blobName) {
    const containerClient = this.getContainerClient(containerName);
    return containerClient.getBlockBlobClient(blobName);
  }

  async generateSASUrl(
    containerName,
    blobName,
    originalFilename,
    expiryHours = 48
  ) {
    if (!this.accountName || !this.accountKey) {
      logger.error("Azure Storage Account credentials are Missing", { traceId: this.traceId });
      throw new Error("Storage Configuration is Missing");
    }
    try {
      const sharedKeyCredential = new StorageSharedKeyCredential(
        this.accountName,
        this.accountKey
      );
      
      // Create a specialized client just for SAS generation to ensure we use the shared key credential directly
      // properly scoped to the blob
      const blobClient = new BlobServiceClient(
        `https://${this.accountName}.blob.core.windows.net`,
        sharedKeyCredential
      )
        .getContainerClient(containerName)
        .getBlockBlobClient(blobName);

      const expiresOn = new Date(new Date().valueOf() + expiryHours * 60 * 60 * 1000);
      
      const sasUrl = await blobClient.generateSasUrl({
        permissions: "r", // Read permission
        expiresOn: expiresOn,
        contentDisposition: `attachment; filename="${
          originalFilename || blobName
        }"`, 
      });

      logger.info(`SAS URL generated for ${blobName}`, {
          containerName,
          blobName,
          expiresAt: expiresOn.toISOString(),
          traceId: this.traceId
      });

      return {
        sasUrl,
        expiresAt: expiresOn.toISOString(),
      };
    } catch (error) {
      logger.error(`Error generating SAS URL for blob: ${blobName}`, {
          containerName,
          blobName,
          error: error.message,
          stack: error.stack,
          traceId: this.traceId
      });
      throw error;
    }
  }

  async checkBlobExists(containerName, blobName) {
    try {
      const blockBlobClient = this.getBlockBlobClient(containerName, blobName);
      return await blockBlobClient.exists();
    } catch (error) {
      logger.error(`Error checking blob existence: ${blobName}`, {
          containerName,
          blobName,
          error: error.message,
          traceId: this.traceId
      });
      return false;
    }
  }

  async findRecordingBlob(containerName, sessionId) {
      // Try common extensions
      const extensions = [".mp4", ".webm", ".mkv", ".ogg"];
      
      // Check paths including the 'livekit/' folder
      const pathsToCheck = [
          `livekit/${sessionId}`,
          ...extensions.map(ext => `livekit/${sessionId}${ext}`),
          sessionId, // Fallback to root just in case
          ...extensions.map(ext => `${sessionId}${ext}`)
      ];

      for (const path of pathsToCheck) {
          if (await this.checkBlobExists(containerName, path)) {
              return path;
          }
      }
      return null;
  }
}

const blobService = new BlobService();
export default blobService;
export { BlobService };
