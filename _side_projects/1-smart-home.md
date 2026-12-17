---
organisation: "Smart home"
organisation_logo: "/cv/side-projects/smart-home.svg"
organisation_link: "/smart-home"
organisation_extra: "Live temperature dashboard for my flat"
---
* Room-by-room temperature and humidity from Zigbee sensors and a tado° thermostat, set against the UK Met Office forecast, with charted history.
* Custom SmartThings hub drivers pass every reading to a Raspberry Pi on the home network, which also reads the thermostat from tado°'s API and forwards everything to the cloud.
* Serverless functions on Cloud Run behind a Fastly CDN, with readings stored in Cloud SQL and all infrastructure in Terraform. The [hub drivers](https://github.com/christianjbrown/smartthings-edge-climate-drivers), [Pi relay](https://github.com/christianjbrown/smartthings-relay) and [Met Office Weather DataHub SDK](https://github.com/christianjbrown/met-office-weather-datahub-api-sdk-php) are open source.
