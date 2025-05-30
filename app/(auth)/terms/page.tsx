import Layout from "@/components/landingpage/Layout";
import { PrivacyHero } from "@/components/privacy/PrivacyHero";
import React from "react";

type Props = {};

const PrivacyPolicy = (props: Props) => {
  return (
    <Layout>
      <div className="w-full lg:w-11/12 mx-auto">
        <PrivacyHero />
        <div className="px-5 py-10 flex flex-col gap-10 max-w-5xl ">
          <div className="flex flex-col gap-5">
            <h1 className="text-2xl md:text-4xl text-[#333] font-medium">
              Introduction
            </h1>
            <p className="">
              PlanetF App is owned and operated by &quot;PlanetF&quot;. PlanetF
              (which relatively means &quot;we&quot;, &quot;our&quot;, and
              &quot;us&quot;) hold our users in high esteem. Hence, the
              importance of creating and utilizing the Privacy Policy. It is
              essential in ensuring that users understand the rules, regulations
              and guidelines entailed in the use of the App.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl md:text-4xl text-[#333] font-medium">
              IDEA OF THE PRIVACY POLICY
            </h2>
            <p>The Privacy Policy is being formulated to describe:</p>
            <ul className="list-disc px-5">
              <li>The business and equally what we offer</li>
              <li>
                How to handle your profile and the implications of mishandling
              </li>
              <li>How we protect your details</li>
              <li>Your payment and purchasing information</li>
              <li>App Reliability</li>
              <li>Marketing, Communication, and Promotion</li>
              <li>Our information or transaction storage limit</li>
              <li>The Perpetrators of Illegal Activity</li>
              <li>Our API Documentation</li>
              <li>Modifications to the Privacy Policy</li>
            </ul>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">
              AGREEMENT TO TERMS OF USE
            </h2>
            <p>
              By accessing or using this App, you (&quot;you&quot; which
              relatively means the customer or user, and organization) that
              enter into these terms and conditions agree to be bound by the
              policies stated below (&quot;Privacy Policy&quot;). This App
              expressly incorporates the App guidelines, rules, notifications,
              or disclaimers that may be displayed, posted and updated on the
              App or notices sent to you. If you do not agree with this policy,
              please do not use this App and do not proceed with any
              registration steps. By continuing to use the App, you agree to be
              bound by this privacy policy.
            </p>
            <p>
              PlanetF reserves the right to change, modify, add or remove
              portions of the privacy policy in its sole discretion at any time
              and without prior notice. Please check this page periodically for
              any modifications. Your continued use of this App following the
              posting of any changes will mean that you understood and accepted
              the changes.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">WHAT WE OFFER</h2>
            <p>
              PlanetF is a modern data-selling platform, giving customers or
              users home-inside-home services and comfort with just their
              smartphones. We offer our customers a wide range of choices
              including airtime purchases, Cable TV subscriptions, electricity
              bill subscriptions, car purchases, airtime to cash conversion, and
              many more as you begin to explore. PlanetF is backed by local
              stakeholders as well as global leaders in consumer technology
              solutions.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">
              YOUR PROFILE/CREDENTIALS
            </h2>
            <p>
              To use PlanetF services, you must provide your (&quot;your&quot;
              which relatively means customer, user, or agent) information via
              our registration form by clicking the sign-up button. This
              information includes, but is not limited to email address, phone
              number, username, and password. Your login credentials are to be
              used by a single user only and you will not be allowed
              simultaneous access using the same access information (i.e.,
              PlanetF login detail). You acknowledge that you are responsible
              for ensuring that no unauthorized access to the App and the
              services is obtained using access information and that you will be
              liable for all such activities conducted through your account
              whether authorized or not.
            </p>
            <p>As the registered user of this account, you will:</p>
            <ul className="list-disc px-5">
              <li>
                Provide true, accurate, current and complete information in all
                fields indicated as compulsory when registering as an
                &apos;Authorized User&apos;.
              </li>
              <li>
                Keep your PlanetF login detail secure and do not let them become
                public knowledge.
              </li>
              <li>
                Inform us immediately, if your PlanetF login detail becomes
                known to any other unauthorized user.
              </li>
            </ul>
            <p>
              If any information provided by you is untrue, inaccurate, not
              current or incomplete, PlanetF has the right to terminate your
              account and refuse any current or future use of the services or
              access to the App.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">
              ACCOUNT PROTECTION
            </h2>
            <p>
              Your password is the fundamental key that secures your Mobile App.
              We encourage you to use distinct passwords including numbers,
              letters and/or special characters to secure your account. The
              information provided on our App shall be saved on your device as
              well as our database automatically, excluding your debit card
              details which will be handled with maximum security.
            </p>
            <p>
              If we obtain any personal information through support requests,
              such information will be treated with stringent confidentiality
              and will not be shared with any third party. Be informed that
              PlanetF will not request your account password and card details or
              transaction pin to resolve any complaint(s). Users are advised to
              keep their passwords safe, and not disclose them to any third
              party. If your password gets compromised, you are advised to
              immediately notify us of such an occurrence, and change your
              password accordingly.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">
              PAYMENT/OVERFUNDING INFORMATION
            </h2>
            <p>
              To process payment or fund wallet on PlanetF, we make use of
              several payment gateways. Please ensure that you do not disclose
              or expose your card details or transaction pin to a third party in
              the course of making payment as PlanetF will not be held
              responsible for any of such cases. You are advised to also
              double-check cell phone numbers, smart card numbers, meter
              numbers, IUC numbers, etc. for the bases of Data Subscription,
              Airtime Purchase or any other subscription whatsoever before
              proceeding to click on the &apos;Payment&apos; icon.
            </p>
            <p>
              In case of overfunding, you need to use up your wallet balance for
              transaction purposes only on the Mobile App. PlanetF doesn&apos;t
              transfer funds to banks. However, if you no longer want to use
              PlanetF Mobile App, then you need to either use up your wallet
              balance for purchases or forfeit it. The reason is that PlanetF
              does not allow the transfer of funds to the bank, but might be
              considered in the nearest future.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">
              MISTAKE IN NUMBER INPUT
            </h2>
            <p>
              PlanetF shall not be held responsible for any wrong number input.
              Kindly double-check every mobile phone number, Smart Card number,
              Meter number and so on, that you are sending data, airtime or any
              subscription to before clicking on the &apos;Payment&apos; button.
              Hence, we won&apos;t be held responsible if a user wants to
              subscribe to DSTV and input a wrong IUC number or a wrong meter
              number for electricity bill payment.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">
              AIRTIME TO CASH CONVERSION AGREEMENT
            </h2>
            <p>
              The airtime conversion rate is not fixed, it fluctuates and for
              this reason, our rate for each network varies per day. Hence, you
              will need to contact us via our social media platforms to know our
              buying rate anytime you want to sell airtime to us.
            </p>
            <p>
              PlanetF reserves the right to return airtime if discovered to be
              fraudulent or gotten through illegal means at any point in time.
              Hence, do not bring fraudulent, hacked or stolen airtime to sell
              to us. We buy airtime of all networks starting from #1,000.00 and
              above as well as VTU with receipt only.
            </p>
            <p>
              Payment is made only after confirmation of airtime and it is a
              must for you to send us the proof of sending. Moreover, you need
              not rush us for payment as you will surely get paid in return on
              or before the close of business on the day the airtime is sent.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">
              NO RETURNS/REFUNDS POLICY
            </h2>
            <p>
              For the avoidance of doubt, to the extent you incur charges, costs
              or fees in accessing the App, you agree and acknowledge that no
              returns and/or refunds will be permitted
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">APP RELIABILITY</h2>
            <p>
              PlanetF aims to keep the App running, available and accessible all
              through the twenty-four (24) hours of a day and seven (7) days of
              a week. We (i.e., PlanetF) also aim to ensure the highest level of
              safety and confidentiality of users&apos; information. However,
              due to technical failures, or routine maintenance, availability
              may be limited. PlanetF shall not be liable for the
              non-availability of the App. You hereby agree to indemnify, defend
              and hold PlanetF directors, affiliates, and agents harmless from
              and against any liability, losses, damages, and costs, including
              limitation, and reasonable attorney&apos;s fees, arising from your
              use of the App.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">
              MARKETING, PROMOTION, AND COMMUNICATION
            </h2>
            <p>
              PlanetF is obliged to share with you, information on new products
              and services, promotional offers and creative that may be of
              interest to you via your personal information supplied upon
              signup. By subscribing to PlanetF Mobile App, you consent to
              Honour World sending you updates on new products. Communication
              will also be made via notifications and billboards display.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">
              TRANSACTION STORAGE LIMIT
            </h2>
            <p>
              The cure or solution period for transaction resolution is only
              within the time frame of 1 month after which access will be denied
              because all transactions would have been cleared from the database
              automatically, to avoid congestion on the Mobile Application.
              Hence, where any complaint is made about transactions performed
              after the expiration of one month, such complaints shall be
              disregarded.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">
              PERPETRATORS OF ILLEGAL ACTIVITY
            </h2>
            <p>
              PlanetF reserves the right to investigate complaints or reported
              violations of these regulations, and to take any action we deemed
              appropriate including but not limited to reporting any suspicious
              and unlawful activities to law enforcement officials, regulators,
              or other third parties and disclosing any information necessary or
              appropriate to such persons or entities relating to users
              profiles, email addresses, usage history, posted materials, IP
              addresses and traffic information. Furthermore, PlanetF is not
              limited to the right to block access from a particular user
              address to this App.
            </p>
            <p>
              PlanetF also reserves the right to sue or persecute anyone or any
              organisation who tries to clone our Mobile App.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">
              API DOCUMENTATION
            </h2>
            <p>
              PlanetF API (Application Programming Interface) grants access to a
              flexible and robust data vending, airtime vending, cable TV and
              utilities vending system that allows Users to integrate with the
              services connected to users’ platforms for seamless vending. We
              reserve the right to enable or disable any API user at all
              material times if any fraudulent activity is suspected or when we
              run out of stock.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">
              MODIFICATIONS TO PRIVACY POLICY
            </h2>
            <p>
              PlanetF reserves the right to change the Privacy Policy at any
              time. Updated versions of the Privacy policy will appear on this
              App and are effective immediately, unless otherwise explicitly
              specified. You are responsible for regularly reviewing the Privacy
              Policy. The continued use of this site after any such changes
              constitutes acknowledgment of, and consent to, such changes.
            </p>
          </div>
          <div className="flex flex-col gap-5">
            <h2 className="text-2xl text-[#333] font-bold">Declaration!</h2>
            <p>
              By proceeding, you agree to open a PlanetF Mobile App or website
              account using the information provided. You confirm that this
              information is accurate and consent to our Terms of Service, which
              govern account usage. You also authorize regular fraud prevention
              checks.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PrivacyPolicy;
