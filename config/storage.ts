import { defineConfig } from 'mimarjs'

// The disks files are kept on, and the one `storage` uses. Each setting is read from the variable beside it. When the
// variable is not set, the framework's default applies, so a new default in a later Mimar reaches this application
// too. This file changes nothing until you edit the function below: set a value there in code, or add what no
// variable can express.
//
// `npx mimar config:show storage` prints the values in use, and `npx mimar docs storage` is the guide.
//
// Setting                        Variable                     Default
// -----------------------------  ---------------------------  -------
// default                        FILESYSTEM_DISK              local
// disks.local.driver             —                            local
// disks.local.root               —                            storage/app/private
// disks.local.serve              —                            signed
// disks.public.driver            —                            local
// disks.public.root              —                            storage/app/public
// disks.public.url               —                            APP_URL, then /storage
// disks.public.serve             —                            public
// disks.s3.driver                —                            s3
// disks.s3.key                   AWS_ACCESS_KEY_ID            unset
// disks.s3.secret                AWS_SECRET_ACCESS_KEY        unset
// disks.s3.token                 AWS_SESSION_TOKEN            unset
// disks.s3.region                AWS_DEFAULT_REGION           us-east-1
// disks.s3.bucket                AWS_BUCKET                   unset
// disks.s3.url                   AWS_URL                      unset
// disks.s3.endpoint              AWS_ENDPOINT                 unset
// disks.s3.usePathStyleEndpoint  AWS_USE_PATH_STYLE_ENDPOINT  false
// disks.s3.serve                 —                            false
export default defineConfig('storage', (storage, env) => {
    // A disk of its own for uploads, used with storage.disk('uploads'):
    // storage.disks.uploads = { driver: 'local', root: 'storage/app/uploads', serve: 'signed' }
})
